import { Routes } from '@angular/router';
import { registrationStepGuard } from './guards/registration-step.guard';
import { RegistrationStore } from './store/registration.store';

export const REGISTRATION_ROUTES: Routes = [
  {
    path: '',
    providers: [RegistrationStore],
    loadComponent: () =>
      import('./pages/registration-page/registration-page.component')
        .then((m) => m.RegistrationPageComponent),
    children: [
      { path: '', redirectTo: 'personal-info', pathMatch: 'full' },
      {
        path: 'personal-info',
        loadComponent: () =>
          import('./components/step1-personal-info/step1-personal-info.component')
            .then((m) => m.Step1PersonalInfoComponent),
      },
      {
        path: 'contact-info',
        loadComponent: () =>
          import('./components/step2-contact-info/step2-contact-info.component')
            .then((m) => m.Step2ContactInfoComponent),
        canActivate: [registrationStepGuard(1)],
      },
      {
        path: 'credentials',
        loadComponent: () =>
          import('./components/step3-credentials/step3-credentials.component')
            .then((m) => m.Step3CredentialsComponent),
        canActivate: [registrationStepGuard(2)],
      },
    ],
  },
];
