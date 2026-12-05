
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { GoalService } from '../../core/services/goal.service';
import {
  Goal,
  GoalPeriodType,
  CreateGoalRequest
} from '../../models/goal.model';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './goals.html',
  styleUrl: './goals.css'
})
export class Goals implements OnInit {
  private readonly goalService = inject(GoalService);
  private readonly fb = inject(FormBuilder);

  readonly goals = signal<Goal[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly showGoalModal = signal(false);
  readonly isSubmitting = signal(false);
  readonly formError = signal('');
  readonly editingGoalId = signal<number | null>(null);
readonly isDeleting = signal<number | null>(null);

  readonly today = new Date().toISOString().slice(0, 10);

  readonly goalForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    target_distance_km: [100, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(9999.99)
    ]],
    period_type: ['monthly' as GoalPeriodType, Validators.required],
    start_date: [this.today, Validators.required],
    end_date: ['', Validators.required]
  });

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
          error.error?.message || 'Unable to load your goals.'
        );
        this.isLoading.set(false);
      }
    });
  }

  openCreateModal(): void {
  this.editingGoalId.set(null);
  this.formError.set('');

  this.goalForm.reset({
    title: '',
    target_distance_km: 100,
    period_type: 'monthly',
    start_date: this.today,
    end_date: ''
  });

  this.showGoalModal.set(true);
}

  closeCreateModal(): void {
    if (this.isSubmitting()) return;

    this.showGoalModal.set(false);
    this.formError.set('');
  }

  submitGoal(): void {
    this.formError.set('');

    if (this.goalForm.invalid) {
      this.goalForm.markAllAsTouched();
      return;
    }

    const formValue = this.goalForm.getRawValue();

    if (formValue.start_date > formValue.end_date) {
      this.formError.set('End date must be after or equal to start date.');
      return;
    }

    const goalData: CreateGoalRequest = {
      title: formValue.title.trim(),
      target_distance_km: Number(formValue.target_distance_km),
      period_type: formValue.period_type,
      start_date: formValue.start_date,
      end_date: formValue.end_date
    };

    this.isSubmitting.set(true);

const goalId = this.editingGoalId();

const request = goalId !== null
  ? this.goalService.updateGoal(goalId, goalData)
  : this.goalService.createGoal(goalData);

request.subscribe({
  next: (response) => {
    if (goalId !== null) {
      this.goals.update(current =>
        current.map(goal =>
          goal.id === goalId ? response.data : goal
        )
      );
    } else {
      this.goals.update(current => [...current, response.data]);
    }

    this.isSubmitting.set(false);
    this.showGoalModal.set(false);
    this.editingGoalId.set(null);
  },
  error: (error) => {
    console.error('Save goal error:', error);

    this.formError.set(
      error.error?.message || 'Failed to save goal. Please try again.'
    );

    this.isSubmitting.set(false);
  }
});

  }

  getPeriodLabel(period: string): string {
    switch (period) {
      case 'monthly': return 'Monthly goal';
      case 'yearly': return 'Yearly goal';
      case 'custom': return 'Custom goal';
      default: return period;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'active': return 'In progress';
      case 'completed': return 'Completed';
      case 'expired': return 'Expired';
      default: return status;
    }
  }

  getProgressColor(status: string): string {
    switch (status) {
      case 'completed': return 'completed';
      case 'expired': return 'expired';
      default: return 'active';
    }
  }

openEditModal(goal: Goal): void {
  this.formError.set('');
  this.editingGoalId.set(goal.id);

  this.goalForm.reset({
    title: goal.title,
    target_distance_km: goal.target_distance_km,
    period_type: goal.period_type,
    start_date: goal.start_date.slice(0, 10),
    end_date: goal.end_date.slice(0, 10)
  });

  this.showGoalModal.set(true);
}

deleteGoal(goal: Goal): void {
  const confirmed = confirm(
    `Are you sure you want to delete "${goal.title}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  this.isDeleting.set(goal.id);

  this.goalService.deleteGoal(goal.id).subscribe({
    next: () => {
      this.goals.update(current =>
        current.filter(item => item.id !== goal.id)
      );

      this.isDeleting.set(null);
    },
    error: (error) => {
      console.error('Delete goal error:', error);

      this.errorMessage.set(
        error.error?.message || 'Failed to delete this goal.'
      );

      this.isDeleting.set(null);
    }
  });
}

}