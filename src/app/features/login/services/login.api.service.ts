import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { TokenResponse } from '../../../../app/core/auth/token.store';

export interface LoginRequest {
  email: string;
  password: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
  deviceFingerprint?: string;
  rememberDevice?: boolean;
}

export interface LoginResponse {
  requiresMfa: boolean;
  mfaToken: string | null;
  accessToken: string | null;
  refreshToken: string;
  expiresIn: number;
  sessionId: string;
}

@Injectable({ providedIn: 'root' })
export class LoginApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.base}/auth/login`, request);
  }

  verifyMfa(mfaSessionToken: string, otpCode: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.base}/mfa/verify`, {
      mfaSessionToken,
      otpCode,
    });
  }

  refresh(refreshToken: string): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.base}/auth/refresh`, { refreshToken });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/logout`, {});
  }

  trustDevice(deviceFingerprint: string, deviceName: string): Observable<void> {
    return this.http.post<void>(`${this.base}/devices/trust`, { deviceFingerprint, deviceName });
  }
}
