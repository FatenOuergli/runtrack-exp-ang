
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GoalService } from '../../core/services/goal.service';
import { Goal } from '../../models/goal.model';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './goals.html',
  styleUrl: './goals.css'
})
export class Goals implements OnInit {
  private readonly goalService = inject(GoalService);

  readonly goals = signal<Goal[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.loadGoals();
  }

  loadGoals(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.goalService.getAllGoals().subscribe({
      next: (response) => {
        this.goals.set(response.data);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load goals:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load your goals. Please try again.'
        );

        this.isLoading.set(false);
      }
    });
  }

  getPeriodLabel(period: string): string {
    switch (period) {
      case 'monthly':
        return 'Monthly goal';
      case 'yearly':
        return 'Yearly goal';
      case 'custom':
        return 'Custom goal';
      default:
        return period;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'active':
        return 'In progress';
      case 'completed':
        return 'Completed';
      case 'expired':
        return 'Expired';
      default:
        return status;
    }
  }

  getProgressColor(status: string): string {
    switch (status) {
      case 'completed':
        return 'completed';
      case 'expired':
        return 'expired';
      default:
        return 'active';
    }
  }
}
