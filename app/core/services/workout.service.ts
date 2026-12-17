import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Workout } from '../models/models';

@Injectable({ providedIn: 'root' })
export class WorkoutService {
  private readonly url = '/api/workouts';
  constructor(private http: HttpClient) {}
  getAll(): Observable<Workout[]> { return this.http.get<Workout[]>(this.url); }
  getById(id: number): Observable<Workout> { return this.http.get<Workout>(`${this.url}/${id}`); }
  create(w: Omit<Workout, 'id' | 'userId'>): Observable<Workout> { return this.http.post<Workout>(this.url, w); }
  update(w: Workout): Observable<Workout> { return this.http.put<Workout>(`${this.url}/${w.id}`, w); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
