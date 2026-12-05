import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Sessions } from './features/sessions/session';
import { MainLayout } from './features/layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { Goals} from './features/goals/goals';

export const routes: Routes = [
  // Public pages
  {path: 'login',component: Login,canActivate: [guestGuard] },
  { path: 'register', component: Register,canActivate: [guestGuard] },
  {  path: '',component: MainLayout,canActivate: [authGuard],children: [
      {path: 'dashboard',loadComponent: () =>import('./features/dashboard/dashboard')
            .then(m => m.Dashboard)},
      {path: 'analytics', loadComponent: () => import('./features/analytics/analytics')
            .then(m => m.Analytics)},
      {path: 'sessions',  component: Sessions},
        { path: 'goals', component: Goals  },
        { path: 'achievements',loadComponent: () =>import('./features/achievements/achievements')
      .then(m => m.Achievements)},
      {
  path: 'coach',
  loadComponent: () =>
    import('./features/coach/coach')
      .then(m => m.Coach)
},

      {path: '',redirectTo: 'dashboard',pathMatch: 'full'}]},
  { path: '**',redirectTo: 'dashboard'},
];