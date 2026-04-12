import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed, inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { LoginApiService, LoginRequest } from '../services/login.api.service';
import { TokenStore } from '../../../core/auth/token.store';
import { ApiError } from '../../../core/errors/api-error.model';
import { environment } from '../../../../environments/environment';

type LoginPhase = 'idle' | 'loading' | 'mfa_pending' | 'trust_device_prompt' | 'success' | 'error';

interface LoginState {
  phase: LoginPhase;
  errorMessage: string | null;
  remainingAttempts: number | null;
  mfaType: 'TOTP' | 'SMS' | null;
}

export const LoginStore = signalStore(
  { providedIn: 'root' },
  withState<LoginState>({
    phase: 'idle',
    errorMessage: null,
    remainingAttempts: null,
    mfaType: null,
  }),
  withComputed(({ phase }) => ({
    isLoading:     computed(() => phase() === 'loading'),
    isMfaPending:  computed(() => phase() === 'mfa_pending'),
    isError:       computed(() => phase() === 'error'),
  })),
  withMethods((
    store,
    loginApi  = inject(LoginApiService),
    tokenStore = inject(TokenStore),
  ) => ({

    login: rxMethod<LoginRequest>(
      pipe(
        tap(() => patchState(store, { phase: 'loading', errorMessage: null })),
        switchMap((request) =>
          loginApi.login(request).pipe(
            tapResponse({
              next: (response) => {
                if (response.requiresMfa) {
                  tokenStore.setMfaSessionToken(response.mfaToken!);
                  patchState(store, {
                    phase: 'mfa_pending',
                    mfaType: null,
                  });
                } else {
                  tokenStore.setTokens({
                    accessToken: response.accessToken!,
                    refreshToken: response.refreshToken,
                    expiresIn: response.expiresIn,
                  });
                  patchState(store, {
                    phase: request.rememberDevice ? 'trust_device_prompt' : 'success',
                  });
                  if (!request.rememberDevice) {
                    window.location.href = environment.shellDashboardUrl;
                  }
                }
              },
              error: (err: ApiError) => {
                patchState(store, {
                  phase: 'error',
                  errorMessage: err.message ?? 'Đăng nhập thất bại. Vui lòng thử lại.',
                  remainingAttempts: (err.details?.['remainingAttempts'] != null)
                    ? Number(err.details['remainingAttempts'])
                    : null,
                });
              },
            })
          )
        )
      )
    ),

    verifyMfa: rxMethod<{ otpCode: string }>(
      pipe(
        tap(() => patchState(store, { phase: 'loading' })),
        switchMap(({ otpCode }) =>
          loginApi.verifyMfa(tokenStore.mfaSessionToken()!, otpCode).pipe(
            tapResponse({
              next: (tokens) => {
                tokenStore.setTokens(tokens);
                patchState(store, { phase: 'success', mfaType: null });
                window.location.href = environment.shellDashboardUrl;
              },
              error: () => {
                patchState(store, {
                  phase: 'mfa_pending',
                  errorMessage: 'Mã OTP không đúng hoặc đã hết hạn.',
                });
              },
            })
          )
        )
      )
    ),

    reset: () => patchState(store, {
      phase: 'idle',
      errorMessage: null,
      remainingAttempts: null,
      mfaType: null,
    }),
  }))
);
