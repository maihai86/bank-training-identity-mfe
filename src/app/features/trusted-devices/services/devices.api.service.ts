import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface TrustedDevice {
  id: string;
  name: string;           // e.g. "Chrome on Windows"
  browserInfo: string;
  lastUsedAt: string;     // ISO datetime
  isCurrent: boolean;
  ipAddress: string;
  location?: string;      // Geo-resolved city, country
}

@Injectable({ providedIn: 'root' })
export class DevicesApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  listDevices(): Observable<TrustedDevice[]> {
    return this.http.get<TrustedDevice[]>(`${this.base}/devices`);
  }

  revokeDevice(deviceId: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/devices/${deviceId}`);
  }

  revokeAllExceptCurrent(): Observable<void> {
    return this.http.delete<void>(`${this.base}/devices`);
  }
}
