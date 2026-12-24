import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { Router } from '@angular/router';
import { RegistrationApiService } from '../services/registration.api.service';
import { TokenStore } from '../../../core/auth/token.store';
import { ErrorHandlerService } from '../../../core/errors/error-handler.service';

export interface RegistrationFormData {
  // Step 1
  firstName: string;
  lastName: string;
  dateOfBirth: string;  // ISO 8601: YYYY-MM-DD
  // Step 2
  email: string;
  phoneNumber: string;
  // Step 3
  password: string;
  agreedToTerms: boolean;
}

interface RegistrationState {
  completedStep: number;
  formData: Partial<RegistrationFormData>;
  isSubmitting: boolean;
  errorMessage: string | null;
  errorCode: string | null;
}

export const RegistrationStore = signalStore(
  withState<RegistrationState>({
    completedStep: 0,
    formData: {},
    isSubmitting: false,
    errorMessage: null,
    errorCode: null,
  }),
  withComputed(({ completedStep }) => ({
    canProceedToStep2: computed(() => completedStep() >= 1),
    canProceedToStep3: computed(() => completedStep() >= 2),
  })),
  withMethods((
    store,
    registrationApi = inject(RegistrationApiService),
    tokenStore      = inject(TokenStore),
    router          = inject(Router),
    errorHandler    = inject(ErrorHandlerService),
  ) => ({

    saveStep(step: number, data: Partial<RegistrationFormData>): void {
      patchState(store, (s) => ({
        formData: { ...s.formData, ...data },
        completedStep: Math.max(s.completedStep, step),
      }));
    },

    submit: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isSubmitting: true, errorMessage: null, errorCode: null })),
        switchMap(() =>
          registrationApi.register(store.formData() as RegistrationFormData).pipe(
            tapResponse({
              next: (response) => {
                // Store provisional_token — needed for KYC flow
                tokenStore.setProvisionalToken(response.provisionalToken);
                patchState(store, { isSubmitting: false });
                router.navigate(['/auth/kyc']);
              },
              error: (err: HttpErrorResponse) => {
                const errorCode = errorHandler.extractCode(err);
                patchState(store, {
                  isSubmitting: false,
                  errorCode,
                  errorMessage: errorCode === 'EMAIL_EXISTS'
                    ? 'Email này đã được sử dụng. Vui lòng đăng nhập hoặc dùng email khác.'
                    : errorHandler.extractMessage(err),
                });
              },
            })
          )
        )
      )
    ),

    reset: () => patchState(store, {
      completedStep: 0,
      formData: {},
      isSubmitting: false,
      errorMessage: null,
      errorCode: null,
    }),
  }))
);
