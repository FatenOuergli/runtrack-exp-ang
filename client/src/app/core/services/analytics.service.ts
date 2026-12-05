import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import {
  DashboardAnalytics,
  DashboardAnalyticsResponse,
  MonthlyTrend,
  MonthlyTrendsResponse,
  YearlyTrend,
  YearlyTrendsResponse,
  WorkoutBreakdown,
  WorkoutBreakdownResponse
} from '../../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/analytics';

  getDashboardAnalytics(
    year: number = new Date().getFullYear()
  ): Observable<DashboardAnalytics> {
    return this.http.get<DashboardAnalyticsResponse>(
      `${this.apiUrl}/dashboard`,
      { params: { year: year.toString() } }
    ).pipe(map(response => response.data));
  }

  getMonthlyTrends(year: number): Observable<MonthlyTrend[]> {
    return this.http.get<MonthlyTrendsResponse>(
      `${this.apiUrl}/monthly`,
      { params: { year: year.toString() } }
    ).pipe(map(response => response.data.months));
  }

  getYearlyTrends(): Observable<YearlyTrend[]> {
    return this.http.get<YearlyTrendsResponse>(
      `${this.apiUrl}/yearly`
    ).pipe(map(response => response.data));
  }

  getWorkoutBreakdown(): Observable<WorkoutBreakdown[]> {
    return this.http.get<WorkoutBreakdownResponse>(
      `${this.apiUrl}/workout-breakdown`
    ).pipe(map(response => response.data));
  }
}