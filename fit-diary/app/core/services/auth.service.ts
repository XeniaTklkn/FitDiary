import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap, throwError, catchError } from 'rxjs';
import { User } from '../models/models';

interface AuthResponse { user: User; token: string; }
const API = '/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'fitdiary_token';
  private readonly USER_KEY = 'fitdiary_user';
  private userSubject = new BehaviorSubject<User | null>(this.restoreUser());
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    if (this.token) {
      this.http.get<User>(`${API}/auth/me`).subscribe({
        next: user => {
          localStorage.setItem(this.USER_KEY, JSON.stringify(user));
          this.userSubject.next(user);
        },
        error: () => this.logout()
      });
    }
  }

  private restoreUser(): User | null {
    try {
      const token = localStorage.getItem(this.TOKEN_KEY);
      return token ? JSON.parse(localStorage.getItem(this.USER_KEY) || 'null') : null;
    } catch { return null; }
  }
  get token(): string | null { return localStorage.getItem(this.TOKEN_KEY); }
  get user(): User | null { return this.userSubject.value; }
  get isLoggedIn(): boolean { return !!this.token && !!this.userSubject.value; }

  register(name: string, email: string, password: string): Observable<User> {
    return this.http.post<AuthResponse>(`${API}/auth/register`, { name, email, password }).pipe(
      tap(response => this.setSession(response)), map(response => response.user), catchError(error => this.handleError(error))
    );
  }
  login(email: string, password: string): Observable<User> {
    return this.http.post<AuthResponse>(`${API}/auth/login`, { email, password }).pipe(
      tap(response => this.setSession(response)), map(response => response.user), catchError(error => this.handleError(error))
    );
  }
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY); localStorage.removeItem(this.USER_KEY);
    this.userSubject.next(null);
  }
  private setSession(response: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, response.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    this.userSubject.next(response.user);
  }
  private handleError(error: HttpErrorResponse) {
    return throwError(() => new Error(error.error?.message || 'Не удалось связаться с сервером'));
  }
}
