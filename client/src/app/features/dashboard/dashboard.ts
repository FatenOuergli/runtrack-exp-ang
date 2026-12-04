import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <main style="padding: 40px; font-family: Arial, sans-serif;">
      <h1>Welcome to RunTrack!</h1>
      <p>Your authentication is working successfully.</p>

      <button (click)="logout()">Logout</button>
    </main>
  `
})
export class Dashboard {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}