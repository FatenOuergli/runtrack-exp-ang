import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';

import { AchievementService } from '../../core/services/achievement.service';
import {
  Achievement,
  AchievementCriteria,
  AchievementStats
} from '../../models/achievement.model';

@Component({
  selector: 'app-achievements',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './achievements.html',
  styleUrl: './achievements.css'
})
export class Achievements implements OnInit {
  private achievementService = inject(AchievementService);

  achievements = signal<Achievement[]>([]);

  stats = signal<AchievementStats>({
    total_sessions: 0,
    total_distance_km: 0,
    longest_single_run_km: 0,
    consecutive_active_months: 0
  });

  isLoading = signal(true);
  isEvaluating = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  newlyUnlocked = signal<Achievement[]>([]);

  ngOnInit(): void {
    this.loadAchievements();
  }

  get unlockedAchievements(): Achievement[] {
    return this.achievements().filter(item => item.unlocked);
  }

  get lockedAchievements(): Achievement[] {
    return this.achievements().filter(item => !item.unlocked);
  }

  loadAchievements(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.achievementService.getAchievements().subscribe({
      next: response => {
        this.achievements.set(response.data.available);
        this.stats.set(response.data.stats);
        this.isLoading.set(false);
      },
      error: error => {
        console.error('Failed to load achievements:', error);
        this.errorMessage.set(
          error.error?.message || 'Could not load achievements. Please try again.'
        );
        this.isLoading.set(false);
      }
    });
  }

  evaluateAchievements(): void {
    this.isEvaluating.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');
    this.newlyUnlocked.set([]);

    this.achievementService.evaluateAchievements().subscribe({
      next: response => {
        const unlocked = response.data.newly_unlocked || [];

        this.newlyUnlocked.set(unlocked);

        this.successMessage.set(
          unlocked.length > 0
            ? `${unlocked.length} new achievement${unlocked.length > 1 ? 's' : ''} unlocked!`
            : 'Evaluation complete. No new achievements yet — keep running!'
        );

        this.isEvaluating.set(false);
        this.loadAchievements();
      },
      error: error => {
        console.error('Achievement evaluation failed:', error);
        this.errorMessage.set(
          error.error?.message || 'Could not evaluate achievements. Please try again.'
        );
        this.isEvaluating.set(false);
      }
    });
  }

  progressFor(achievement: Achievement): number {
    if (achievement.unlocked) return 100;

    const target = Number(achievement.threshold_value);

    if (!target || target <= 0) return 0;

    const current = this.currentValueFor(achievement.criteria_type);

    return Math.min(100, Math.max(0, (current / target) * 100));
  }

  currentValueFor(criteria: AchievementCriteria): number {
    const currentStats = this.stats();

    switch (criteria) {
      case 'total_runs':
        return currentStats.total_sessions;

      case 'total_distance':
        return currentStats.total_distance_km;

      case 'single_run_distance':
        return currentStats.longest_single_run_km;

      case 'streak_months':
        return currentStats.consecutive_active_months;

      default:
        return 0;
    }
  }

  progressText(achievement: Achievement): string {
    const current = this.currentValueFor(achievement.criteria_type);
    const target = Number(achievement.threshold_value);

    if (achievement.criteria_type === 'total_distance' ||
        achievement.criteria_type === 'single_run_distance') {
      return `${current.toFixed(1)} / ${target.toFixed(1)} km`;
    }

    if (achievement.criteria_type === 'streak_months') {
      return `${current} / ${target} months`;
    }

    return `${current} / ${target} runs`;
  }

  iconFor(criteria: AchievementCriteria): string {
    switch (criteria) {
      case 'total_runs':
        return '🏃';

      case 'total_distance':
        return '🏅';

      case 'single_run_distance':
        return '🏆';

      case 'streak_months':
        return '🔥';

      default:
        return '🏅';
    }
  }
}