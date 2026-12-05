
import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { SessionService } from '../../core/services/session.service';

import {
  RunningSession,
  RunType,
  CreateSessionRequest
} from '../../models/session.model';

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sessions.html',
  styleUrl: './sessions.css'
})
export class Sessions implements OnInit {

  private readonly sessionService = inject(SessionService);
  private readonly fb = inject(FormBuilder);

  readonly sessions = signal<RunningSession[]>([]);
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly isFormOpen = signal(false);
  readonly editingSessionId = signal<number | null>(null);

  readonly runTypes: { value: RunType; label: string }[] = [
    { value: 'easy', label: 'Easy Run' },
    { value: 'recovery', label: 'Recovery Run' },
    { value: 'long_run', label: 'Long Run' },
    { value: 'interval_training', label: 'Interval Training' }
  ];

  readonly sessionForm = this.fb.nonNullable.group({
    run_date: [this.getToday(), Validators.required],
    distance_km: [0, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(9999.99)
    ]],
    duration_hours: [0, [
      Validators.required,
      Validators.min(0),
      Validators.max(99)
    ]],
    duration_minutes: [0, [
      Validators.required,
      Validators.min(0),
      Validators.max(59)
    ]],
    run_type: ['easy' as RunType, Validators.required],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadSessions();
  }

  loadSessions(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.sessionService.getAll().subscribe({
      next: (response) => {
        const sortedSessions = [...response.data.sessions]
          .sort((a, b) =>
            new Date(b.run_date).getTime() -
            new Date(a.run_date).getTime()
          );

        this.sessions.set(sortedSessions);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Sessions loading failed:', error);

        this.errorMessage.set(
          error.error?.message ||
          'Unable to load your running sessions.'
        );

        this.isLoading.set(false);
      }
    });
  }

  openAddForm(): void {
    this.editingSessionId.set(null);

    this.sessionForm.reset({
      run_date: this.getToday(),
      distance_km: 0,
      duration_hours: 0,
      duration_minutes: 0,
      run_type: 'easy',
      notes: ''
    });

    this.successMessage.set('');
    this.errorMessage.set('');
    this.isFormOpen.set(true);
  }

  openEditForm(session: RunningSession): void {
    const totalMinutes = Math.floor(
      session.duration_seconds / 60
    );

    this.editingSessionId.set(session.id);

    this.sessionForm.reset({
      run_date: session.run_date.slice(0, 10),
      distance_km: Number(session.distance_km),
      duration_hours: Math.floor(totalMinutes / 60),
      duration_minutes: totalMinutes % 60,
      run_type: session.run_type,
      notes: session.notes || ''
    });

    this.successMessage.set('');
    this.errorMessage.set('');
    this.isFormOpen.set(true);
  }

  closeForm(): void {
    if (this.isSaving()) return;

    this.isFormOpen.set(false);
    this.editingSessionId.set(null);
  }

  saveSession(): void {
    if (this.sessionForm.invalid) {
      this.sessionForm.markAllAsTouched();
      return;
    }

    const formValue = this.sessionForm.getRawValue();

    const durationSeconds =
      (Number(formValue.duration_hours) * 3600) +
      (Number(formValue.duration_minutes) * 60);

    if (durationSeconds <= 0) {
      this.errorMessage.set(
        'Duration must be greater than zero.'
      );
      return;
    }

    const requestData: CreateSessionRequest = {
      run_date: formValue.run_date,
      distance_km: Number(formValue.distance_km),
      duration_seconds: durationSeconds,
      run_type: formValue.run_type,
      notes: formValue.notes.trim()
    };

    this.isSaving.set(true);
    this.errorMessage.set('');

    const sessionId = this.editingSessionId();

    const request = sessionId
      ? this.sessionService.update(sessionId, requestData)
      : this.sessionService.create(requestData);

    request.subscribe({
      next: (response) => {
        const savedSession = response.data.session;

        this.sessions.update(currentSessions => {
          const updated = sessionId
            ? currentSessions.map(session =>
                session.id === sessionId
                  ? savedSession
                  : session
              )
            : [...currentSessions, savedSession];

          return updated.sort((a, b) =>
            new Date(b.run_date).getTime() -
            new Date(a.run_date).getTime()
          );
        });

        this.isSaving.set(false);
        this.isFormOpen.set(false);

        this.successMessage.set(
          sessionId
            ? 'Running session updated successfully.'
            : 'Running session created successfully.'
        );
      },
      error: (error) => {
        console.error('Saving session failed:', error);

        this.errorMessage.set(
          error.error?.message ||
          'Unable to save this running session.'
        );

        this.isSaving.set(false);
      }
    });
  }

  deleteSession(session: RunningSession): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${session.distance_km} km session?`
    );

    if (!confirmed) return;

    this.sessionService.delete(session.id).subscribe({
      next: () => {
        this.sessions.update(current =>
          current.filter(item => item.id !== session.id)
        );

        this.successMessage.set(
          'Running session deleted successfully.'
        );

        this.errorMessage.set('');
      },
      error: (error) => {
        console.error('Deleting session failed:', error);

        this.errorMessage.set(
          error.error?.message ||
          'Unable to delete this session.'
        );
      }
    });
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    return `${minutes} min`;
  }

  formatPace(seconds: number): string {
    if (!seconds || seconds <= 0) return '--:--';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, '0')}`;
  }

  getRunTypeLabel(type: RunType): string {
    return this.runTypes.find(item => item.value === type)?.label
      || type;
  }

  private getToday(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 10);
  }
  get totalDistanceKm(): number {
  return this.sessions().reduce(
    (total, session) => total + Number(session.distance_km),
    0
  );
}

get totalDurationHours(): number {
  return this.sessions().reduce(
    (total, session) => total + session.duration_seconds,
    0
  ) / 3600;
}
}
