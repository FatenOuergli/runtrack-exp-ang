import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { DashboardAnalytics } from '../../models/analytics.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly analyticsService = inject(AnalyticsService);
  private readonly router = inject(Router);

  readonly currentUser$ = this.authService.currentUser$;

  readonly analytics = signal<DashboardAnalytics | null>(null);
  readonly isLoadingAnalytics = signal(true);
  readonly analyticsError = signal('');

  ngOnInit(): void {
    this.loadAnalytics();
  }
  retryAnalytics(): void {
  this.loadAnalytics();
}

  private loadAnalytics(): void {
    this.isLoadingAnalytics.set(true);
    this.analyticsError.set('');

    this.analyticsService.getDashboardAnalytics().subscribe({
      next: (data) => {
        this.analytics.set(data);
        this.isLoadingAnalytics.set(false);
      },
      error: (error) => {
        console.error('Analytics loading failed:', error);

        this.analyticsError.set(
          error.error?.message || 'Unable to load your running statistics.'
        );

        this.isLoadingAnalytics.set(false);
      }
    });
  }

  formatPace(seconds: number): string {
    if (!seconds || seconds <= 0) {
      return '--:--';
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);

    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}