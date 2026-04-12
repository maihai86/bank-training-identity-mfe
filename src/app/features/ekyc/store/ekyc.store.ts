import { signalStore, withState, withMethods, withComputed, patchState } from '@ngrx/signals';
import { computed, inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { Router } from '@angular/router';
import { KycApiService } from '../services/kyc.api.service';
import { LivenessSdkService } from '../services/liveness-sdk.service';

type KycStep = 'document_upload' | 'liveness' | 'review' | 'pending' | 'approved' | 'rejected';

interface EkycState {
  kycCaseId: string | null;
  currentStep: KycStep;
  extractedName: string | null;
  extractedDob: string | null;
  extractedIdNumber: string | null;
  ocrConfidence: number | null;
  livenessSessionToken: string | null;
  livenessScore: number | null;
  kycStatus: string | null;
  rejectionReasons: string[];
  isLoading: boolean;
  errorMessage: string | null;
}

export const EkycStore = signalStore(
  withState<EkycState>({
    kycCaseId: null,
    currentStep: 'document_upload',
    extractedName: null,
    extractedDob: null,
    extractedIdNumber: null,
    ocrConfidence: null,
    livenessSessionToken: null,
    livenessScore: null,
    kycStatus: null,
    rejectionReasons: [],
    isLoading: false,
    errorMessage: null,
  }),
  withComputed(({ currentStep }) => ({
    isApproved:  computed(() => currentStep() === 'approved'),
    isPending:   computed(() => currentStep() === 'pending'),
    isRejected:  computed(() => currentStep() === 'rejected'),
  })),
  withMethods((
    store,
    kycApi      = inject(KycApiService),
    livenessSDK = inject(LivenessSdkService),
    router      = inject(Router),
  ) => ({

    initKycCase: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(() =>
          kycApi.createCase().pipe(
            tapResponse({
              next: (kycCase) => patchState(store, {
                kycCaseId: kycCase.id,
                currentStep: 'document_upload',
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể khởi tạo KYC. Vui lòng thử lại.',
              }),
            })
          )
        )
      )
    ),

    submitDocument: rxMethod<{ file: File; documentType: string; side: 'FRONT' | 'BACK' }>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(({ file, documentType, side }) =>
          kycApi.submitDocument(store.kycCaseId()!, file, documentType, side).pipe(
            tapResponse({
              next: (doc) => {
                if (side === 'BACK') {
                  patchState(store, {
                    extractedName: doc.extractedName,
                    extractedDob: doc.extractedDob,
                    extractedIdNumber: doc.extractedIdNumber,
                    ocrConfidence: doc.ocrConfidence,
                    currentStep: 'liveness',
                    isLoading: false,
                  });
                  router.navigate(['/auth/kyc/liveness']);
                } else {
                  patchState(store, { isLoading: false });
                }
              },
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Tài liệu không hợp lệ. Vui lòng thử lại.',
              }),
            })
          )
        )
      )
    ),

    startLiveness: rxMethod<void>(
      pipe(
        switchMap(() =>
          kycApi.startLiveness(store.kycCaseId()!).pipe(
            tapResponse({
              next: (session) => patchState(store, { livenessSessionToken: session.sessionToken }),
              error: () => patchState(store, { errorMessage: 'Không thể khởi động xác minh khuôn mặt.' }),
            })
          )
        )
      )
    ),

    completeLiveness: rxMethod<{ resultToken: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true })),
        switchMap(({ resultToken }) =>
          kycApi.completeLiveness(store.kycCaseId()!, resultToken).pipe(
            tapResponse({
              next: (result) => {
                const nextStep: KycStep = result.kycStatus === 'APPROVED' ? 'approved'
                  : result.kycStatus === 'REJECTED' ? 'rejected'
                  : 'review';
                patchState(store, {
                  livenessScore: result.faceMatchScore,
                  currentStep: nextStep,
                  kycStatus: result.kycStatus,
                  rejectionReasons: result.rejectionReasons ?? [],
                  isLoading: false,
                });
                router.navigate(['/auth/kyc/result']);
              },
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Xác minh khuôn mặt thất bại.',
              }),
            })
          )
        )
      )
    ),
  }))
);
