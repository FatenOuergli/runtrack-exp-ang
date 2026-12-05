
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AchievementsResponse,
  EvaluateAchievementsResponse
} from '../../models/achievement.model';

@Injectable({
  providedIn: 'root'
})
export class AchievementService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/achievements';

  // Retrieve all badges and the current user's achievement statistics.
  getAchievements(): Observable<AchievementsResponse> {
    return this.http.get<AchievementsResponse>(this.apiUrl);
  }

  // Evaluate progress and award any newly unlocked badges.
  evaluateAchievements(): Observable<EvaluateAchievementsResponse> {
    return this.http.post<EvaluateAchievementsResponse>(
      `${this.apiUrl}/evaluate`,
      {}
    );
  }
}
