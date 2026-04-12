import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed, inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { Router } from '@angular/router';
import { MfaApiService, MfaMethod } from '../services/mfa.api.service';

type MfaSetupStep = 'method_select' | 'totp_setup' | 'sms_setup' | 'complete';

interface MfaSetupState {
  currentStep: MfaSetupStep;
  selectedMethod: MfaMethod | null;
  totpUri: string | null;
  totpSecretKey: string | null;
  smsPhone: string | null;
  maskedPhone: string | null;
  activeMethods: MfaMethod[];
  isLoading: boolean;
  errorMessage: string | null;
}

export const MfaSetupStore = signalStore(
  { providedIn: 'root' },
  withState<MfaSetupState>({
    currentStep: 'method_select',
    selectedMethod: null,
    totpUri: null,
    totpSecretKey: null,
    smsPhone: null,
    maskedPhone: null,
    activeMethods: [],
    isLoading: false,
    errorMessage: null,
  }),
  withComputed((store) => ({
    isTotpActive: computed(() => store.activeMethods().includes('TOTP')),
    isSmsActive: computed(() => store.activeMethods().includes('SMS')),
  })),
  withMethods((store, mfaApi = inject(MfaApiService), router = inject(Router)) => ({

    selectMethod(method: MfaMethod): void {
      patchState(store, {
        selectedMethod: method,
        currentStep: method === 'TOTP' ? 'totp_setup' : 'sms_setup',
        errorMessage: null,
      });
    },

    loadActiveMethods: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true })),
        switchMap(() =>
          mfaApi.getMfaMethods().pipe(
            tapResponse({
              next: (res) => patchState(store, {
                activeMethods: res.activeMethods,
                isLoading: false,
              }),
              error: () => patchState(store, { isLoading: false }),
            })
          )
        )
      )
    ),

    startTotpEnroll: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(() =>
          mfaApi.enrollTotp().pipe(
            tapResponse({
              next: (res) => patchState(store, {
                totpUri: res.otpAuthUri,
                totpSecretKey: res.secretKey,
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể khởi tạo TOTP. Vui lòng thử lại.',
              }),
            })
          )
        )
      )
    ),

    verifyTotp: rxMethod<{ otpCode: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ otpCode }) =>
          mfaApi.verifyTotpEnrollment(otpCode).pipe(
            tapResponse({
              next: () => {
                patchState(store, {
                  currentStep: 'complete',
                  activeMethods: [...store.activeMethods(), 'TOTP'],
                  isLoading: false,
                });
                router.navigate(['/auth/mfa-setup/complete']);
              },
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Mã xác thực không đúng. Kiểm tra lại ứng dụng authenticator.',
              }),
            })
          )
        )
      )
    ),

    startSmsEnroll: rxMethod<{ phoneNumber: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ phoneNumber }) =>
          mfaApi.enrollSms(phoneNumber).pipe(
            tapResponse({
              next: (res) => patchState(store, {
                smsPhone: phoneNumber,
                maskedPhone: res.maskedPhone,
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Số điện thoại không hợp lệ hoặc không thể gửi OTP.',
              }),
            })
          )
        )
      )
    ),

    verifySms: rxMethod<{ otpCode: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ otpCode }) =>
          mfaApi.verifySmsEnrollment(otpCode).pipe(
            tapResponse({
              next: () => {
                patchState(store, {
                  currentStep: 'complete',
                  activeMethods: [...store.activeMethods(), 'SMS'],
                  isLoading: false,
                });
                router.navigate(['/auth/mfa-setup/complete']);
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
  }))
);
