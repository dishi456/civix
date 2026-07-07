import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { Shell } from './layout/shell';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/auth/auth').then((m) => m.Auth),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'petitions', loadComponent: () => import('./pages/petitions/petition-list').then((m) => m.PetitionList) },
      { path: 'petitions/new', loadComponent: () => import('./pages/petitions/petition-form').then((m) => m.PetitionForm) },
      { path: 'petitions/:id/edit', loadComponent: () => import('./pages/petitions/petition-form').then((m) => m.PetitionForm) },
      { path: 'petitions/:id', loadComponent: () => import('./pages/petitions/petition-detail').then((m) => m.PetitionDetail) },
      { path: 'polls', loadComponent: () => import('./pages/polls/poll-list').then((m) => m.PollList) },
      { path: 'polls/new', loadComponent: () => import('./pages/polls/poll-form').then((m) => m.PollForm) },
      { path: 'polls/:id', loadComponent: () => import('./pages/polls/poll-detail').then((m) => m.PollDetail) },
      { path: 'officials', loadComponent: () => import('./pages/officials/officials').then((m) => m.Officials) },
      { path: 'reports', loadComponent: () => import('./pages/reports/reports').then((m) => m.Reports) },
      { path: 'settings', loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings) },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '' },
];
