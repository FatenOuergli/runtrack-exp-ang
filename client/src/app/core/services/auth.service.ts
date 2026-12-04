import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map, catchError, of } from 'rxjs';

import {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthMeResponse,
  AuthResult
} from '../../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/auth';

  private readonly currentUserSubject = new BehaviorSubject<User | null>(null);

  readonly currentUser$ = this.currentUserSubject.asObservable();

  get token(): string | null {
    return sessionStorage.getItem('runtrack_token');
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  private saveSession(result: AuthResult): void {
    sessionStorage.setItem('runtrack_token', result.token);
    this.currentUserSubject.next(result.user);
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      data
    ).pipe(
      tap(response => this.saveSession(response.data))
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      data
    ).pipe(
      tap(response => this.saveSession(response.data))
    );
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<AuthMeResponse>(
      `${this.apiUrl}/me`
    ).pipe(
      map(response => response.data.user),
      tap(user => this.currentUserSubject.next(user))
    );
  }

  restoreSession(): Observable<void> {
    if (!this.token) {
      return of(undefined);
    }

    return this.getCurrentUser().pipe(
      map(() => undefined),
      catchError(() => {
        this.logout();
        return of(undefined);
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('runtrack_token');
    this.currentUserSubject.next(null);
  }
}