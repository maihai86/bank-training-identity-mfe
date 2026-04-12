import { Routes } from '@angular/router';

export const EKYC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/ekyc-wizard-page/ekyc-wizard-page.component')
        .then((m) => m.EkycWizardPageComponent),
    children: [
      { path: '', redirectTo: 'document-upload', pathMatch: 'full' },
      {
        path: 'document-upload',
        loadComponent: () =>
          import('./components/document-upload/document-upload.component')
            .then((m) => m.DocumentUploadComponent),
      },
      {
        path: 'liveness',
        loadComponent: () =>
          import('./components/liveness-capture/liveness-capture.component')
            .then((m) => m.LivenessCaptureComponent),
      },
      {
        path: 'review',
        loadComponent: () =>
          import('./components/review-extracted-data/review-extracted-data.component')
            .then((m) => m.ReviewExtractedDataComponent),
      },
      {
        path: 'result',
        loadComponent: () =>
          import('./components/kyc-result/kyc-result.component')
            .then((m) => m.KycResultComponent),
      },
    ],
  },
];
