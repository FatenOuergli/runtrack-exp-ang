
import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';

import { Observable, BehaviorSubject, tap, map } from 'rxjs';

import {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthMeResponse,
  AuthResult
} from '../../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/api/auth';

  private readonly currentUserSubject =
    new BehaviorSubject<User | null>(null);

  readonly currentUser$ = this.currentUserSubject.asObservable();

  // Retrieve the stored JWT.
  get token(): string | null {
    return sessionStorage.getItem('runtrack_token');
  }

  // Check whether a token exists.
  get isAuthenticated(): boolean {
    return !!this.token;
  }

  // Store the authentication result.
  private saveSession(result: AuthResult): void {
    sessionStorage.setItem('runtrack_token', result.token);

    this.currentUserSubject.next(result.user);
  }

  // Register a new user.
  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, data)
      .pipe(
        tap(response => this.saveSession(response.data))
      );
  }

  // Authenticate an existing user.
  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, data)
      .pipe(
        tap(response => this.saveSession(response.data))
      );
  }

  // Retrieve the authenticated user's information.
  getCurrentUser(): Observable<User> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`
    });

    return this.http
      .get<AuthMeResponse>(`${this.apiUrl}/me`, { headers })
      .pipe(
        map(response => response.data.user),
        tap(user => this.currentUserSubject.next(user))
      );
  }

  // Clear the current session.
  logout(): void {
    sessionStorage.removeItem('runtrack_token');

    this.currentUserSubject.next(null);
  }
}
