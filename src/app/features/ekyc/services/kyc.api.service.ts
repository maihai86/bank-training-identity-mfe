import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface KycCase { id: string; status: string; }

export interface DocumentResult {
  extractedName: string | null;
  extractedDob: string | null;
  extractedIdNumber: string | null;
  ocrConfidence: number;
}

export interface LivenessSession { sessionToken: string; }

export interface LivenessResult {
  faceMatchScore: number;
  kycStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  rejectionReasons?: string[];
}

@Injectable({ providedIn: 'root' })
export class KycApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/kyc`;

  createCase(): Observable<KycCase> {
    return this.http.post<KycCase>(`${this.base}/cases`, {});
  }

  submitDocument(
    caseId: string,
    file: File,
    documentType: string,
    side: 'FRONT' | 'BACK',
  ): Observable<DocumentResult> {
    const form = new FormData();
    form.append('file', file);
    form.append('documentType', documentType);
    form.append('side', side);
    return this.http.post<DocumentResult>(`${this.base}/cases/${caseId}/documents`, form);
  }

  startLiveness(caseId: string): Observable<LivenessSession> {
    return this.http.post<LivenessSession>(`${this.base}/cases/${caseId}/liveness/start`, {});
  }

  completeLiveness(caseId: string, resultToken: string): Observable<LivenessResult> {
    return this.http.post<LivenessResult>(`${this.base}/cases/${caseId}/liveness/complete`, {
      resultToken,
    });
  }

  getStatus(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.base}/status`);
  }
}
