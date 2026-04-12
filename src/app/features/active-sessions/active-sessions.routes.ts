import { Routes } from '@angular/router';

export const ACTIVE_SESSIONS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/session-list/session-list.component').then(
        (m) => m.SessionListComponent
      ),
  },
];
