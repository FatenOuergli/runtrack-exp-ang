import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CoachReportResponse } from '../../models/coach.model';

@Injectable({
  providedIn: 'root'
})
export class CoachService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/coach';

  generateReport(): Observable<CoachReportResponse> {
    return this.http.post<CoachReportResponse>(
      `${this.apiUrl}/report`,
      {}
    );
  }
}