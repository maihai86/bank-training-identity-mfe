import { Routes } from '@angular/router';

export const MFA_SETUP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/mfa-method-selector/mfa-method-selector.component').then(
        (m) => m.MfaMethodSelectorComponent
      ),
  },
  {
    path: 'totp',
    loadComponent: () =>
      import('./components/totp-setup/totp-setup.component').then(
        (m) => m.TotpSetupComponent
      ),
  },
  {
    path: 'sms',
    loadComponent: () =>
      import('./components/sms-otp-setup/sms-otp-setup.component').then(
        (m) => m.SmsOtpSetupComponent
      ),
  },
  {
    path: 'complete',
    loadComponent: () =>
      import('./components/mfa-complete/mfa-complete.component').then(
        (m) => m.MfaCompleteComponent
      ),
  },
];
