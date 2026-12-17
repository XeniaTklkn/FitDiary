import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Metric } from '../models/models';

@Injectable({ providedIn: 'root' })
export class MetricService {
  private readonly url = '/api/metrics';
  constructor(private http: HttpClient) {}
  getAll(): Observable<Metric[]> { return this.http.get<Metric[]>(this.url); }
  create(m: Omit<Metric, 'id' | 'userId'>): Observable<Metric> { return this.http.post<Metric>(this.url, m); }
  update(m: Metric): Observable<Metric> { return this.http.put<Metric>(`${this.url}/${m.id}`, m); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
