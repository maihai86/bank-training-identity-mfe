import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

// ─── Public routes (unauthenticated) ──────────────────────────────────────────
export const IDENTITY_ROUTES: Routes = [
  {
    path: '',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/login/pages/login-page/login-page.component')
            .then((m) => m.LoginPageComponent),
        title: 'Đăng nhập — VietDigiBank',
      },
      {
        path: 'register',
        loadChildren: () =>
          import('./features/registration/registration.routes')
            .then((m) => m.REGISTRATION_ROUTES),
        title: 'Đăng ký tài khoản',
      },
      {
        path: 'kyc',
        loadChildren: () =>
          import('./features/ekyc/ekyc.routes')
            .then((m) => m.EKYC_ROUTES),
        canActivate: [authGuard],  // Cần provisional_token sau register
        title: 'Xác minh danh tính',
      },
      {
        path: 'reset-password',
        loadChildren: () =>
          import('./features/reset-credentials/reset-credentials.routes')
            .then((m) => m.RESET_CREDENTIALS_ROUTES),
        title: 'Đặt lại mật khẩu',
      },
      {
        path: 'mfa-setup',
        loadChildren: () =>
          import('./features/mfa-setup/mfa-setup.routes')
            .then((m) => m.MFA_SETUP_ROUTES),
        canActivate: [authGuard],
        title: 'Thiết lập xác thực hai yếu tố',
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
    ],
  },
];

// ─── Authenticated: Device management ─────────────────────────────────────────
export const DEVICE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/trusted-devices/components/device-list/device-list.component')
        .then((m) => m.DeviceListComponent),
    canActivate: [authGuard],
    title: 'Thiết bị tin cậy',
  },
];

// ─── Authenticated: Session management ────────────────────────────────────────
export const SESSION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/active-sessions/components/session-list/session-list.component')
        .then((m) => m.SessionListComponent),
    canActivate: [authGuard],
    title: 'Phiên đăng nhập',
  },
];
