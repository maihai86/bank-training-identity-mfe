import { Component, inject } from '@angular/core';
import { OtpInputComponent } from '../../../../shared/components/otp-input/otp-input.component';
import { SessionTimerComponent } from '../../../../shared/components/session-timer/session-timer.component';
import { MatButtonModule } from '@angular/material/button';
import { ResetCredentialsStore } from '../../store/reset-credentials.store';

@Component({
  selector: 'id-otp-verification',
  standalone: true,
  imports: [OtpInputComponent, SessionTimerComponent, MatButtonModule],
  template: `
    <div class="otp-verification">
      <h2 class="section-title">Nhập mã xác thực</h2>
      <p class="section-subtitle">
        Mã OTP đã được gửi đến <strong>{{ store.identifier() }}</strong>
      </p>

      <id-otp-input (otpComplete)="onOtpComplete($event)" />

      <div class="timer-row">
        <span class="timer-label">Mã hết hạn sau:</span>
        <id-session-timer [totalSeconds]="300" (expired)="onExpired()" />
      </div>

      @if (store.errorMessage()) {
        <div class="alert-error">{{ store.errorMessage() }}</div>
      }

      @if (expired()) {
        <div class="alert-warning">
          Mã OTP đã hết hạn.
          <button mat-button (click)="resend()">Gửi lại</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .otp-verification { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 24px; }
    .timer-row {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; color: #6B778C;
      margin-top: 16px;
    }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-top: 12px;
    }
    .alert-warning {
      background: #FFFAE6; color: #974F0C;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-top: 12px;
      display: flex; align-items: center; justify-content: space-between;
    }
  `],
})
export class OtpVerificationComponent {
  readonly store = inject(ResetCredentialsStore);
  expired = () => false;  // local signal-like for simplicity

  onOtpComplete(otp: string): void {
    this.store.verifyOtp({ otpCode: otp });
  }

  onExpired(): void {
    // Simple flag — production would use signal()
  }

  resend(): void {
    if (this.store.identifier()) {
      this.store.initiateReset({ identifier: this.store.identifier()! });
    }
  }
}
