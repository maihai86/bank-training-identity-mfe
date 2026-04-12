import { signalStore, withState, withMethods, patchState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SessionsApiService, ActiveSession } from '../services/sessions.api.service';

interface SessionsState {
  sessions: ActiveSession[];
  pendingRevokeId: string | null;
  isLoading: boolean;
  errorMessage: string | null;
}

export const SessionsStore = signalStore(
  { providedIn: 'root' },
  withState<SessionsState>({
    sessions: [],
    pendingRevokeId: null,
    isLoading: false,
    errorMessage: null,
  }),
  withMethods((store, api = inject(SessionsApiService)) => ({

    loadSessions: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { isLoading: true, errorMessage: null })),
        switchMap(() =>
          api.listSessions().pipe(
            tapResponse({
              next: (sessions) => patchState(store, { sessions, isLoading: false }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể tải danh sách phiên đăng nhập.',
              }),
            })
          )
        )
      )
    ),

    confirmRevoke(sessionId: string): void {
      patchState(store, { pendingRevokeId: sessionId });
    },

    cancelRevoke(): void {
      patchState(store, { pendingRevokeId: null });
    },

    revokeSession: rxMethod<{ sessionId: string }>(
      pipe(
        tap(() => patchState(store, { isLoading: true })),
        switchMap(({ sessionId }) =>
          api.revokeSession(sessionId).pipe(
            tapResponse({
              next: () => patchState(store, {
                sessions: store.sessions().filter((s) => s.id !== sessionId),
                pendingRevokeId: null,
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể kết thúc phiên đăng nhập.',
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
                sessions: store.sessions().filter((s) => s.isCurrent),
                isLoading: false,
              }),
              error: () => patchState(store, {
                isLoading: false,
                errorMessage: 'Không thể kết thúc tất cả phiên đăng nhập.',
              }),
            })
          )
        )
      )
    ),
  }))
);
