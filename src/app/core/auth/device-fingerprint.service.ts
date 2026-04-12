import { Injectable } from '@angular/core';

/**
 * Generates a stable device fingerprint for trusted-device recognition.
 * Uses available browser signals; result is hashed before sending to the server.
 */
@Injectable({ providedIn: 'root' })
export class DeviceFingerprintService {
  private cachedFingerprint: string | null = null;

  getDeviceName(): string {
    const ua = navigator.userAgent;
    let os = 'Unknown OS';
    if (/Windows/.test(ua)) os = 'Windows';
    else if (/Mac OS X/.test(ua)) os = 'macOS';
    else if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad/.test(ua)) os = 'iOS';
    else if (/Linux/.test(ua)) os = 'Linux';

    let browser = 'Unknown Browser';
    if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Safari\//.test(ua)) browser = 'Safari';

    return `${browser} on ${os}`;
  }

  async getFingerprint(): Promise<string> {
    if (this.cachedFingerprint) {
      return this.cachedFingerprint;
    }
    const raw = this.collectSignals();
    this.cachedFingerprint = await this.hashSignals(raw);
    return this.cachedFingerprint;
  }

  private collectSignals(): string {
    const signals = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height + 'x' + screen.colorDepth,
      new Date().getTimezoneOffset().toString(),
      navigator.hardwareConcurrency?.toString() ?? '',
      navigator.platform ?? '',
    ];
    return signals.join('|');
  }

  private async hashSignals(raw: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(raw);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
}
