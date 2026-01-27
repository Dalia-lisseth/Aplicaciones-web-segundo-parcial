import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ActorService } from '../../services/actor.service';
import { MovieActorService } from '../../services/movie-actor.service';
import { Actor } from '../../models/actor';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-actor-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './actor-form.component.html',
  styleUrl: './actor-form.component.css'
})
export class ActorFormComponent implements OnInit {
  actorForm: FormGroup;
  actors: Actor[] = [];
  movieId: string | null = null;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private actorService: ActorService,
    private movieActorService: MovieActorService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.actorForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    this.movieId = this.route.snapshot.queryParams['movieId'];
    this.loadActors();
  }

  loadActors(): void {
    this.actorService.getActors().subscribe({
      next: (actors) => this.actors = actors
    });
  }

  onCreateActor(): void {
    if (this.actorForm.invalid) {
      Object.keys(this.actorForm.controls).forEach(key => {
        this.actorForm.get(key)?.markAsTouched();
      });
      return;
    }
    this.submitting = true;
    const actorData = this.actorForm.value;
    this.actorService.createActor(actorData).subscribe({
      next: (result) => {
        if (result) {
          alert('Actor creado');
          this.actorForm.reset();
          this.loadActors();
        }
        this.submitting = false;
      }
    });
  }

  onSelectActor(actorId: string): void {
    if (!this.movieId) {
      alert('No hay película seleccionada');
      return;
    }
    this.movieActorService.addActorToMovie(this.movieId, actorId).subscribe({
      next: (result) => {
        if (result) {
          alert('Actor agregado a la película');
          this.router.navigate(['/movies/edit', this.movieId]);
        } else {
          alert('Error al agregar actor');
        }
      }
    });
  }

  onCancel(): void {
    if (this.movieId) {
      this.router.navigate(['/movies/edit', this.movieId]);
    } else {
      this.router.navigate(['/movies']);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.actorForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getErrorMessage(fieldName: string): string {
    const field = this.actorForm.get(fieldName);
    if (field?.hasError('required')) return 'Campo requerido';
    if (field?.hasError('minlength')) {
      return `Mínimo ${field.errors?.['minlength'].requiredLength} caracteres`;
    }
    return '';
  }
}
