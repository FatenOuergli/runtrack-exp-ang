import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  inject,
  signal
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { Chart, registerables } from 'chart.js';

import { AnalyticsService } from '../../core/services/analytics.service';
import {
  MonthlyTrend,
  YearlyTrend,
  WorkoutBreakdown
} from '../../models/analytics.model';
import { ChangeDetectorRef } from '@angular/core';
Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css'
})
export class Analytics implements AfterViewInit, OnDestroy {

  private readonly analyticsService = inject(AnalyticsService);
  private readonly cdr = inject(ChangeDetectorRef);

  @ViewChild('monthlyChart')
  monthlyCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('workoutChart')
  workoutCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('yearlyChart')
  yearlyCanvas!: ElementRef<HTMLCanvasElement>;

  readonly selectedYear = new Date().getFullYear();

  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly monthlyData = signal<MonthlyTrend[]>([]);
  readonly yearlyData = signal<YearlyTrend[]>([]);
  readonly workoutData = signal<WorkoutBreakdown[]>([]);

  private monthlyChart?: Chart;
  private workoutChart?: Chart;
  private yearlyChart?: Chart;

  ngAfterViewInit(): void {
    this.loadAnalytics();
  }

  private loadAnalytics(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    forkJoin({
      monthly: this.analyticsService.getMonthlyTrends(this.selectedYear),
      yearly: this.analyticsService.getYearlyTrends(),
      workouts: this.analyticsService.getWorkoutBreakdown()
    }).subscribe({
      next: (result) => {
        //1. store the api results!
        this.monthlyData.set(result.monthly);
        this.yearlyData.set(result.yearly);
        this.workoutData.set(result.workouts);
        //2. stop loading
        this.isLoading.set(false);
        //3. force angular to render the conditional canvases
        this.cdr.detectChanges();
        //4. create the charts
        this.createCharts();
      },
      error: (error) => {
        console.error('Analytics loading failed:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to load analytics data.'
        );

        this.isLoading.set(false);
      }
    });
  }

  private createCharts(): void {
    this.destroyCharts();

    this.createMonthlyChart();
    this.createWorkoutChart();
    this.createYearlyChart();
  }

  private createMonthlyChart(): void {
    const data = this.monthlyData();

    this.monthlyChart = new Chart(this.monthlyCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map(month => month.month_name),
        datasets: [{
          label: 'Distance (km)',
          data: data.map(month => month.total_distance_km),
          backgroundColor: '#c5f36b',
          borderRadius: 6,
          maxBarThickness: 35
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#9da99e'
            },
            grid: {
              color: '#29342c'
            }
          },
          x: {
            ticks: {
              color: '#9da99e'
            },
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  private createWorkoutChart(): void {
    const data = this.workoutData();

    const labels: Record<string, string> = {
      easy: 'Easy Run',
      recovery: 'Recovery',
      long_run: 'Long Run',
      interval_training: 'Interval Training'
    };

    const colors = [
      '#c5f36b',
      '#7da5e8',
      '#e9a45b',
      '#bd91e8'
    ];

    this.workoutChart = new Chart(this.workoutCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: data.map(item => labels[item.run_type] || item.run_type),
        datasets: [{
          data: data.map(item => item.total_sessions),
          backgroundColor: colors,
          borderColor: '#18221b',
          borderWidth: 4,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#b6c1b7',
              padding: 18,
              usePointStyle: true
            }
          }
        }
      }
    });
  }

  private createYearlyChart(): void {
    const data = this.yearlyData();

    this.yearlyChart = new Chart(this.yearlyCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: data.map(item => item.year.toString()),
        datasets: [{
          label: 'Distance (km)',
          data: data.map(item => item.total_distance_km),
          borderColor: '#c5f36b',
          backgroundColor: 'rgba(197, 243, 107, 0.12)',
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#c5f36b'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#9da99e'
            },
            grid: {
              color: '#29342c'
            }
          },
          x: {
            ticks: {
              color: '#9da99e'
            },
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  private destroyCharts(): void {
    this.monthlyChart?.destroy();
    this.workoutChart?.destroy();
    this.yearlyChart?.destroy();

    this.monthlyChart = undefined;
    this.workoutChart = undefined;
    this.yearlyChart = undefined;
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }
}