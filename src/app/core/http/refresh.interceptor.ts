import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { TokenStore, TokenResponse } from '../auth/token.store';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

// Module-level state — shared across all interceptor calls
let isRefreshing = false;
const refreshComplete$ = new BehaviorSubject<boolean>(false);

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStore = inject(TokenStore);
  const http = inject(HttpClient);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || req.url.includes('/auth/refresh')) {
        return throwError(() => error);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        refreshComplete$.next(false);

        const refreshToken = tokenStore.refreshToken();
        if (!refreshToken) {
          tokenStore.clearTokens();
          router.navigate(['/auth/login']);
          return throwError(() => error);
        }

        return http
          .post<TokenResponse>(`${environment.apiBaseUrl}/auth/refresh`, { refreshToken })
          .pipe(
            switchMap((tokens) => {
              isRefreshing = false;
              tokenStore.setTokens(tokens);
              refreshComplete$.next(true);
              return next(req.clone({
                setHeaders: { Authorization: `Bearer ${tokens.accessToken}` },
              }));
            }),
            catchError((refreshError) => {
              isRefreshing = false;
              tokenStore.clearTokens();
              router.navigate(['/auth/login']);
              return throwError(() => refreshError);
            })
          );
      }

      // Đang refresh → queue request lại cho đến khi refresh xong
      return refreshComplete$.pipe(
        filter((done) => done),
        take(1),
        switchMap(() =>
          next(req.clone({
            setHeaders: { Authorization: `Bearer ${tokenStore.accessToken()}` },
          }))
        )
      );
    })
  );
};
