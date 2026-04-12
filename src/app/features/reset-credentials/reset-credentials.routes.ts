import { Routes } from '@angular/router';

export const RESET_CREDENTIALS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/initiate-reset/initiate-reset.component').then(
        (m) => m.InitiateResetComponent
      ),
  },
  {
    path: 'verify-otp',
    loadComponent: () =>
      import('./components/otp-verification/otp-verification.component').then(
        (m) => m.OtpVerificationComponent
      ),
  },
  {
    path: 'new-password',
    loadComponent: () =>
      import('./components/new-password-form/new-password-form.component').then(
        (m) => m.NewPasswordFormComponent
      ),
  },
  {
    path: 'complete',
    loadComponent: () =>
      import('./components/reset-complete/reset-complete.component').then(
        (m) => m.ResetCompleteComponent
      ),
  },
];
