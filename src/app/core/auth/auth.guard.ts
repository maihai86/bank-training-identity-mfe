import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenStore } from './token.store';

export const authGuard: CanActivateFn = (route) => {
  const tokenStore = inject(TokenStore);
  const router = inject(Router);

  // Kiểm tra cả access_token lẫn provisional_token (sau register, trước KYC)
  if (tokenStore.hasValidToken()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: router.url },
  });
};
