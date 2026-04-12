import { Routes } from '@angular/router';

export const BIOMETRIC_AUTH_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/biometric-prompt/biometric-prompt.component').then(
        (m) => m.BiometricPromptComponent
      ),
  },
];
