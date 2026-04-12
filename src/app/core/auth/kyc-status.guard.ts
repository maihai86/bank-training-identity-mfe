import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, catchError, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface KycStatusResponse {
  status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'NOT_STARTED';
}

/**
 * Guards routes that require completed KYC (e.g., dashboard, payments).
 * Redirects to /auth/kyc if KYC is not yet approved.
 */
export const kycStatusGuard: CanActivateFn = () => {
  const http = inject(HttpClient);
  const router = inject(Router);

  return http.get<KycStatusResponse>(`${environment.apiBaseUrl}/kyc/status`).pipe(
    map((res) => {
      if (res.status === 'APPROVED') {
        return true;
      }
      return router.createUrlTree(['/kyc']);
    }),
    catchError(() => of(router.createUrlTree(['/login'])))
  );
};
