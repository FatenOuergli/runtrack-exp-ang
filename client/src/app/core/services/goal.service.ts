
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Goal,
  CreateGoalRequest,
  UpdateGoalRequest,
  GoalsResponse,
  GoalResponse,
  GoalActionResponse
} from '../../models/goal.model';

@Injectable({
  providedIn: 'root'
})
export class GoalService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/api/goals';

  // GET /api/goals
  getAllGoals(): Observable<GoalsResponse> {
    return this.http.get<GoalsResponse>(this.apiUrl);
  }

  // GET /api/goals/:id
  getGoalById(id: number): Observable<GoalResponse> {
    return this.http.get<GoalResponse>(`${this.apiUrl}/${id}`);
  }

  // POST /api/goals
  createGoal(data: CreateGoalRequest): Observable<GoalResponse> {
    return this.http.post<GoalResponse>(this.apiUrl, data);
  }

  // PUT /api/goals/:id
  updateGoal(
    id: number,
    data: UpdateGoalRequest
  ): Observable<GoalResponse> {
    return this.http.put<GoalResponse>(`${this.apiUrl}/${id}`, data);
  }

  // DELETE /api/goals/:id
  deleteGoal(id: number): Observable<GoalActionResponse> {
    return this.http.delete<GoalActionResponse>(`${this.apiUrl}/${id}`);
  }
}
