import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = '/api/admin/users';
  constructor(private http: HttpClient) {}
  getUsers(): Observable<User[]> { return this.http.get<User[]>(this.api); }
  changeRole(id: number, role: 'user' | 'admin'): Observable<User> {
    return this.http.put<User>(`${this.api}/${id}/role`, { role });
  }
  deleteUser(id: number): Observable<void> { return this.http.delete<void>(`${this.api}/${id}`); }
}
