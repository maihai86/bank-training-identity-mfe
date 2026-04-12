import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ActiveSession {
  id: string;
  deviceName: string;
  browserInfo: string;
  ipAddress: string;
  location?: string;
  startedAt: string;    // ISO datetime
  lastActivityAt: string;
  isCurrent: boolean;
}

@Injectable({ providedIn: 'root' })
export class SessionsApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  listSessions(): Observable<ActiveSession[]> {
    return this.http.get<ActiveSession[]>(`${this.base}/sessions`);
  }

  revokeSession(sessionId: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/sessions/${sessionId}`);
  }

  revokeAllExceptCurrent(): Observable<void> {
    return this.http.delete<void>(`${this.base}/sessions`);
  }
}
