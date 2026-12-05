import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';

import { CoachService } from '../../core/services/coach.service';
import { CoachReportData } from '../../models/coach.model';

@Component({
  selector: 'app-coach',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './coach.html',
  styleUrl: './coach.css'
})
export class Coach {
  private coachService = inject(CoachService);

  reportData = signal<CoachReportData | null>(null);
  isGenerating = signal(false);
  errorMessage = signal('');

  generateReport(): void {
    if (this.isGenerating()) return;

    this.isGenerating.set(true);
    this.errorMessage.set('');

    this.coachService.generateReport().subscribe({
      next: response => {
        this.reportData.set(response.data);
        this.isGenerating.set(false);
      },
      error: error => {
        console.error('AI Coach report error:', error);

        this.errorMessage.set(
          error.error?.message ||
          'Unable to generate your report. Please try again.'
        );

        this.isGenerating.set(false);
      }
    });
  }
}