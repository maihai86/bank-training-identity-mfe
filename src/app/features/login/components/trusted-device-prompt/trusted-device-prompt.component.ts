import { Component, inject } from '@angular/core';
import { LoginApiService } from '../../services/login.api.service';
import { DeviceFingerprintService } from '../../../../core/auth/device-fingerprint.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'id-trusted-device-prompt',
  standalone: true,
  template: `
    <div class="trust-prompt">
      <div class="trust-icon">🛡️</div>
      <h2>Tin cậy thiết bị này?</h2>
      <p>
        Lần sau đăng nhập trên thiết bị này sẽ không cần xác thực thêm trong vòng 30 ngày.
      </p>
      <div class="trust-actions">
        <button class="btn-trust" (click)="trustAndContinue()">Tin cậy thiết bị này</button>
        <button class="btn-skip" (click)="skipAndContinue()">Bỏ qua</button>
      </div>
    </div>
  `,
  styles: [`
    .trust-prompt { text-align: center; }
    .trust-icon { font-size: 48px; margin-bottom: 12px; }
    h2 { font-size: 18px; color: #172B4D; margin-bottom: 8px; }
    p { font-size: 13px; color: #6B778C; margin-bottom: 24px; }
    .trust-actions { display: flex; flex-direction: column; gap: 10px; }
    .btn-trust {
      background: #0052CC;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 14px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: background 150ms ease;
    }
    .btn-trust:hover { background: #003FA3; }
    .btn-skip {
      background: transparent;
      color: #6B778C;
      border: 1px solid #DFE1E6;
      border-radius: 8px;
      padding: 12px;
      font-size: 14px;
      cursor: pointer;
    }
  `],
})
export class TrustedDevicePromptComponent {
  private readonly loginApi = inject(LoginApiService);
  private readonly fingerprint = inject(DeviceFingerprintService);

  async trustAndContinue(): Promise<void> {
    const fp = await this.fingerprint.getFingerprint();
    const deviceName = this.fingerprint.getDeviceName();
    this.loginApi.trustDevice(fp, deviceName).subscribe({
      complete: () => { window.location.href = environment.shellDashboardUrl; },
      error: () => { window.location.href = environment.shellDashboardUrl; },  // Non-critical; continue on failure
    });
  }

  skipAndContinue(): void {
    window.location.href = environment.shellDashboardUrl;
  }
}
