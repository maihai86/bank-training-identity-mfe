import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { DevicesApiService, TrustedDevice } from '../services/devices.api.service';

interface TrustedDevicesState {
  devices: TrustedDevice[];
  pendingRevokeId: string | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export const TrustedDevicesStore = signalStore(
  { providedIn: 'root' },
  withState<TrustedDevicesState>({
    devices: [],
    pendingRevokeId: null,
    isLoading: false,
    errorMessage: null,
  }),
  withMethods((store, api = inject(DevicesApiService)) => ({

    loadDevices: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(() =>
          api.listDevices().pipe(
            tapResponse({
              next: (devices) => patchState(store, { devices, isLoading: false }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể tải danh sách thiết bị.',
              }),
            })
          )
        )
      )
    ),

    confirmRevoke(deviceId: string): void {
      patchState(store, { pendingRevokeId: deviceId });
    },

    cancelRevoke(): void {
      patchState(store, { pendingRevokeId: null });
    },

    revokeDevice: rxMethod<{ deviceId: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true })),
        switchMap(({ deviceId }) =>
          api.revokeDevice(deviceId).pipe(
            tapResponse({
              next: () => patchState(store, {
                devices: store.devices().filter((d) => d.id !== deviceId),
                pendingRevokeId: null,
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể thu hồi thiết bị. Vui lòng thử lại.',
              }),
            })
          )
        )
      )
    ),

    revokeAll: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true })),
        switchMap(() =>
          api.revokeAllExceptCurrent().pipe(
            tapResponse({
              next: () => patchState(store, {
                devices: store.devices().filter((d) => d.isCurrent),
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể thu hồi tất cả thiết bị.',
              }),
            })
          )
        )
      )
    ),
  }))
);
