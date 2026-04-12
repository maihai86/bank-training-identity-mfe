import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { Router } from '@angular/router';
import { ResetCredentialsApiService } from '../services/reset-credentials.api.service';

type ResetStep = 'initiate' | 'verify_otp' | 'new_password' | 'complete';

interface ResetCredentialsState {
  currentStep: ResetStep;
  identifier: string | null;   // email or phone
  resetToken: string | null;
  otpVerified: boolean;
  isLoading: boolean;
  errorMessage: string | null;
}

export const ResetCredentialsStore = signalStore(
  { providedIn: 'root' },
  withState<ResetCredentialsState>({
    currentStep: 'initiate',
    identifier: null,
    resetToken: null,
    otpVerified: false,
    isLoading: false,
    errorMessage: null,
  }),
  withMethods((
    store,
    api = inject(ResetCredentialsApiService),
    router = inject(Router),
  ) => ({

    initiateReset: rxMethod<{ identifier: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ identifier }) =>
          api.initiateReset(identifier).pipe(
            tapResponse({
              next: (res) => {
                patchState(store, {
                  identifier,
                  resetToken: res.resetToken,
                  currentStep: 'verify_otp',
                  isLoading: false,
                });
                router.navigate(['/auth/reset-password/verify-otp']);
              },
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không tìm thấy tài khoản với thông tin này.',
              }),
            })
          )
        )
      )
    ),

    verifyOtp: rxMethod<{ otpCode: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ otpCode }) =>
          api.verifyOtp(store.resetToken()!, otpCode).pipe(
            tapResponse({
              next: () => {
                patchState(store, {
                  otpVerified: true,
                  currentStep: 'new_password',
                  isLoading: false,
                });
                router.navigate(['/auth/reset-password/new-password']);
              },
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Mã OTP không đúng hoặc đã hết hạn.',
              }),
            })
          )
        )
      )
    ),

    setNewPassword: rxMethod<{ newPassword: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ newPassword }) =>
          api.setNewPassword(store.resetToken()!, newPassword).pipe(
            tapResponse({
              next: () => {
                patchState(store, { currentStep: 'complete', isLoading: false });
                router.navigate(['/auth/reset-password/complete']);
              },
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
              }),
            })
          )
        )
      )
    ),
  }))
);
