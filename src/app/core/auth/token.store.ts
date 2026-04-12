import { Injectable, signal, computed } from '@angular/core';

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;  // seconds
}

interface TokenState {
  accessToken: string | null;
  refreshToken: string | null;
  provisionalToken: string | null;  // Sau register, trước KYC approval
  mfaSessionToken: string | null;   // Trong khi chờ MFA verify
  expiresAt: number | null;         // Unix timestamp (ms)
}

@Injectable({ providedIn: 'root' })
export class TokenStore {
  // KHÔNG dùng localStorage — token chỉ sống trong memory
  private readonly _state = signal<TokenState>({
    accessToken: null,
    refreshToken: null,
    provisionalToken: null,
    mfaSessionToken: null,
    expiresAt: null,
  });

  // ─── Selectors ──────────────────────────────────────────────────────────────
  readonly accessToken     = computed(() => this._state().accessToken);
  readonly refreshToken    = computed(() => this._state().refreshToken);
  readonly provisionalToken = computed(() => this._state().provisionalToken);
  readonly mfaSessionToken  = computed(() => this._state().mfaSessionToken);
  readonly isAuthenticated  = computed(() => !!this._state().accessToken);

  readonly isTokenExpired = computed(() => {
    const expiresAt = this._state().expiresAt;
    if (!expiresAt) return true;
    return Date.now() >= expiresAt - 30_000;  // 30s buffer
  });

  // ─── Mutations ──────────────────────────────────────────────────────────────
  setTokens(response: TokenResponse): void {
    this._state.update((s) => ({
      ...s,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      provisionalToken: null,
      mfaSessionToken: null,
      expiresAt: Date.now() + response.expiresIn * 1000,
    }));
  }

  setProvisionalToken(token: string): void {
    this._state.update((s) => ({ ...s, provisionalToken: token }));
  }

  setMfaSessionToken(token: string): void {
    this._state.update((s) => ({ ...s, mfaSessionToken: token }));
  }

  clearTokens(): void {
    this._state.set({
      accessToken: null,
      refreshToken: null,
      provisionalToken: null,
      mfaSessionToken: null,
      expiresAt: null,
    });
  }

  hasValidToken(): boolean {
    const { accessToken, provisionalToken } = this._state();
    return !!(accessToken && !this.isTokenExpired()) || !!provisionalToken;
  }
}
