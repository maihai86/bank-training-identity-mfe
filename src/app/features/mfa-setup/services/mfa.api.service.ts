import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface TotpEnrollResponse {
  otpAuthUri: string;   // otpauth://totp/VietDigiBank:user@email?secret=BASE32SECRET&issuer=VietDigiBank
  secretKey: string;    // Base32 — for manual entry
}

export interface SmsEnrollResponse {
  maskedPhone: string;  // e.g. +84 *** *** 123
}

export type MfaMethod = 'TOTP' | 'SMS';

@Injectable({ providedIn: 'root' })
export class MfaApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  getMfaMethods(): Observable<{ methods: MfaMethod[]; activeMethods: MfaMethod[] }> {
    return this.http.get<{ methods: MfaMethod[]; activeMethods: MfaMethod[] }>(
      `${this.base}/mfa/methods`
    );
  }

  enrollTotp(): Observable<TotpEnrollResponse> {
    return this.http.post<TotpEnrollResponse>(`${this.base}/mfa/totp/enroll`, {});
  }

  verifyTotpEnrollment(otpCode: string): Observable<void> {
    return this.http.post<void>(`${this.base}/mfa/totp/verify-enrollment`, { otpCode });
  }

  enrollSms(phoneNumber: string): Observable<SmsEnrollResponse> {
    return this.http.post<SmsEnrollResponse>(`${this.base}/mfa/sms/enroll`, { phoneNumber });
  }

  verifySmsEnrollment(otpCode: string): Observable<void> {
    return this.http.post<void>(`${this.base}/mfa/sms/verify-enrollment`, { otpCode });
  }

  disableMfaMethod(method: MfaMethod): Observable<void> {
    return this.http.delete<void>(`${this.base}/mfa/methods/${method}`);
  }
}
