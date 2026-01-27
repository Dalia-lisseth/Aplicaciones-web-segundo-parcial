import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Movie, MovieWithDetails } from '../models/movie';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MovieService {

  private apiUrl = environment.supabaseUrl;
  private apiKey = environment.supabaseKey;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'apikey': this.apiKey,
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    });
  }

  getMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(
      `${this.apiUrl}/movies?order=title.asc`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(error => {
        console.error('Error al obtener películas:', error);
        return of([]);
      })
    );
  }

  getMoviesWithDetails(): Observable<MovieWithDetails[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/movies?select=*,categories(id,name),movie_actors(actors(id,name))&order=title.asc`,
      { headers: this.getHeaders() }
    ).pipe(
      map(movies => movies.map(movie => {
        // Supabase devuelve categories como objeto cuando hay relación 1:1
        const category = movie.categories ? {
          id: movie.categories.id,
          name: movie.categories.name
        } : undefined;

        // Supabase devuelve movie_actors como array con objetos que contienen actors
        const actors = movie.movie_actors?.map((ma: any) => ({
          id: ma.actors?.id,
          name: ma.actors?.name
        })).filter((actor: any) => actor.id && actor.name) || [];

        return {
          ...movie,
          category,
          actors
        };
      })),
      catchError(error => {
        console.error('Error al obtener películas con detalles:', error);
        return of([]);
      })
    );
  }

  getMovie(id: string): Observable<Movie | null> {
    return this.http.get<Movie[]>(
      `${this.apiUrl}/movies?id=eq.${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      map(movies => movies && movies.length > 0 ? movies[0] : null),
      catchError(() => of(null))
    );
  }

  createMovie(movie: Omit<Movie, 'id' | 'created_at'>): Observable<Movie | null> {
    return this.http.post<Movie[]>(
      `${this.apiUrl}/movies`, movie,
      { headers: this.getHeaders() }
    ).pipe(
      map(movies => movies && movies.length > 0 ? movies[0] : null),
      catchError(() => of(null))
    );
  }

  updateMovie(id: string, movie: Partial<Movie>): Observable<Movie | null> {
    const { id: _, created_at, ...movieData } = movie as Movie;
    return this.http.patch<Movie[]>(
      `${this.apiUrl}/movies?id=eq.${id}`, movieData,
      { headers: this.getHeaders() }
    ).pipe(
      map(movies => movies && movies.length > 0 ? movies[0] : null),
      catchError(() => of(null))
    );
  }

  deleteMovie(id: string): Observable<boolean> {
    return this.http.delete(
      `${this.apiUrl}/movies?id=eq.${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
}
