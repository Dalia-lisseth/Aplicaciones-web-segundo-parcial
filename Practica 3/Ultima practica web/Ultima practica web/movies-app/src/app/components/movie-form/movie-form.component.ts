import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { CategoryService } from '../../services/category.service';
import { MovieActorService } from '../../services/movie-actor.service';
import { Category } from '../../models/category';
import { Actor } from '../../models/actor';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-movie-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './movie-form.component.html',
  styleUrl: './movie-form.component.css'
})
export class MovieFormComponent implements OnInit {
  movieForm: FormGroup;
  categories: Category[] = [];
  movieActors: Actor[] = [];
  isEditMode = false;
  movieId: string | null = null;
  loading = false;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private movieService: MovieService,
    private categoryService: CategoryService,
    private movieActorService: MovieActorService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.movieForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      category_id: ['', [Validators.required]],
      image: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      description: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.movieId = this.route.snapshot.paramMap.get('id');
    if (this.movieId) {
      this.isEditMode = true;
      this.loadMovie(this.movieId);
      this.loadMovieActors(this.movieId);
    }
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => this.categories = categories
    });
  }

  loadMovie(id: string): void {
    this.loading = true;
    this.movieService.getMovie(id).subscribe({
      next: (movie) => {
        if (movie) {
          this.movieForm.patchValue({
            title: movie.title,
            category_id: movie.category_id,
            image: movie.image,
            description: movie.description
          });
        }
        this.loading = false;
      }
    });
  }

  loadMovieActors(movieId: string): void {
    this.movieActorService.getActorsByMovie(movieId).subscribe({
      next: (actors) => this.movieActors = actors
    });
  }

  onSubmit(): void {
    if (this.movieForm.invalid) {
      Object.keys(this.movieForm.controls).forEach(key => {
        this.movieForm.get(key)?.markAsTouched();
      });
      return;
    }
    this.submitting = true;
    const movieData = this.movieForm.value;
    if (this.isEditMode && this.movieId) {
      this.movieService.updateMovie(this.movieId, movieData).subscribe({
        next: (result) => {
          if (result) {
            alert('Película actualizada');
            this.router.navigate(['/movies']);
          }
          this.submitting = false;
        }
      });
    } else {
      this.movieService.createMovie(movieData).subscribe({
        next: (result) => {
          if (result) {
            alert('Película creada');
            this.router.navigate(['/movies']);
          }
          this.submitting = false;
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/movies']);
  }

  goToNewCategory(): void {
    this.router.navigate(['/categories/new'], {
      queryParams: { returnUrl: this.router.url }
    });
  }

  goToAddActor(): void {
    if (this.isEditMode && this.movieId) {
      this.router.navigate(['/actors/select'], { queryParams: { movieId: this.movieId } });
    } else {
      alert('Guarda la película primero');
    }
  }

  removeActor(actorId: string): void {
    if (!this.movieId) return;
    if (confirm('¿Remover este actor?')) {
      this.movieActorService.removeActorFromMovie(this.movieId, actorId).subscribe({
        next: () => {
          if (this.movieId) this.loadMovieActors(this.movieId);
        }
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.movieForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.movieForm.get(fieldName);
    if (field?.hasError('required')) return 'Campo requerido';
    if (field?.hasError('minlength')) {
      return `Mínimo ${field.errors?.['minlength'].requiredLength} caracteres`;
    }
    if (field?.hasError('pattern')) return 'URL inválida (debe empezar con http:// o https://)';
    return '';
  }
}
