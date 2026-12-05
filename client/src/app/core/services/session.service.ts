
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  RunningSession,
  CreateSessionRequest,
  UpdateSessionRequest,
  SessionsResponse,
  SessionResponse,
  DeleteSessionResponse
} from '../../models/session.model';

@Injectable({
  providedIn: 'root'
})
export class SessionService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/api/sessions';

  // Retrieve all sessions belonging to the authenticated user
  getAll(): Observable<SessionsResponse> {
    return this.http.get<SessionsResponse>(this.apiUrl);
  }

  // Retrieve one session
  getById(id: number): Observable<SessionResponse> {
    return this.http.get<SessionResponse>(`${this.apiUrl}/${id}`);
  }

  // Create a new running session
  create(data: CreateSessionRequest): Observable<SessionResponse> {
    return this.http.post<SessionResponse>(this.apiUrl, data);
  }

  // Update an existing session
  update(
    id: number,
    data: UpdateSessionRequest
  ): Observable<SessionResponse> {
    return this.http.put<SessionResponse>(
      `${this.apiUrl}/${id}`,
      data
    );
  }

  // Delete a session
  delete(id: number): Observable<DeleteSessionResponse> {
    return this.http.delete<DeleteSessionResponse>(
      `${this.apiUrl}/${id}`
    );
  }
}
