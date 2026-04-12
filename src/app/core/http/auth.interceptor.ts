import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenStore } from '../auth/token.store';

const PUBLIC_ENDPOINTS = [
  '/auth/register',
  '/auth/login',
  '/auth/reset-password',
  '/auth/refresh',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStore = inject(TokenStore);

  // Public endpoints: không inject token
  if (PUBLIC_ENDPOINTS.some((ep) => req.url.includes(ep))) {
    return next(req);
  }

  // KYC endpoints sau register: dùng provisional_token
  const provisionalToken = tokenStore.provisionalToken();
  if (req.url.includes('/kyc/') && provisionalToken) {
    return next(req.clone({
      setHeaders: { Authorization: `Bearer ${provisionalToken}` },
    }));
  }

  // Các endpoint khác: dùng access_token
  const accessToken = tokenStore.accessToken();
  if (accessToken) {
    return next(req.clone({
      setHeaders: { Authorization: `Bearer ${accessToken}` },
    }));
  }

  return next(req);
};
