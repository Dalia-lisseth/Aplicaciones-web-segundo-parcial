import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { MovieActorService } from '../../services/movie-actor.service';
import { MovieWithDetails } from '../../models/movie';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-movie-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-list.component.html',
  styleUrl: './movie-list.component.css'
})
export class MovieListComponent implements OnInit {
  movies: MovieWithDetails[] = [];
  loading = true;

  constructor(
    private movieService: MovieService,
    private movieActorService: MovieActorService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMovies();
  }

  loadMovies(): void {
    this.loading = true;
    this.movieService.getMoviesWithDetails().subscribe({
      next: (movies) => {
        this.movies = movies;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onEdit(movieId: string): void {
    this.router.navigate(['/movies/edit', movieId]);
  }

  onDelete(movieId: string, movieTitle: string): void {
    if (confirm(`¿Eliminar "${movieTitle}"?`)) {
      this.movieActorService.removeAllActorsFromMovie(movieId).subscribe({
        next: () => {
          this.movieService.deleteMovie(movieId).subscribe({
            next: (success) => {
              if (success) {
                alert('Película eliminada');
                this.loadMovies();
              }
            }
          });
        }
      });
    }
  }

  onCreateNew(): void {
    this.router.navigate(['/movies/new']);
  }

  getActorsNames(actors?: Array<{ id: string; name: string }>): string {
    if (!actors || actors.length === 0) {
      return '';
    }
    return actors.map(a => a.name).join(', ');
  }
}
