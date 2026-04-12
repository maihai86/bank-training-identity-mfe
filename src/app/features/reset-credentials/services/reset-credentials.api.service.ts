import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface InitiateResetResponse {
  resetToken: string;   // short-lived token scoped to password reset only
  expiresIn: number;    // seconds
}

@Injectable({ providedIn: 'root' })
export class ResetCredentialsApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  initiateReset(identifier: string): Observable<InitiateResetResponse> {
    return this.http.post<InitiateResetResponse>(`${this.base}/auth/reset-password/initiate`, {
      identifier,   // email or phone number
    });
  }

  verifyOtp(resetToken: string, otpCode: string): Observable<{ verified: boolean }> {
    return this.http.post<{ verified: boolean }>(`${this.base}/auth/reset-password/verify-otp`, {
      resetToken,
      otpCode,
    });
  }

  setNewPassword(resetToken: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.base}/auth/reset-password/confirm`, {
      resetToken,
      newPassword,
    });
  }
}
