import { Component, inject } from '@angular/core';
import { LoginStore } from '../../store/login.store';
import { OtpInputComponent } from '../../../../shared/components/otp-input/otp-input.component';
import { SessionTimerComponent } from '../../../../shared/components/session-timer/session-timer.component';

@Component({
  selector: 'id-mfa-challenge',
  standalone: true,
  imports: [OtpInputComponent, SessionTimerComponent],
  template: `
    <div class="mfa-challenge">
      <div class="mfa-icon">
        {{ store.mfaType() === 'SMS' ? '📱' : '🔐' }}
      </div>

      <h2 class="mfa-title">Xác thực hai yếu tố</h2>
      <p class="mfa-subtitle">
        @if (store.mfaType() === 'SMS') {
          Nhập mã OTP đã gửi đến số điện thoại của bạn.
        } @else {
          Nhập mã từ ứng dụng xác thực (TOTP).
        }
      </p>

      <id-session-timer [totalSeconds]="300" (expired)="onTimerExpired()" />

      @if (store.errorMessage()) {
        <div class="alert-error" role="alert">{{ store.errorMessage() }}</div>
      }

      <id-otp-input
        [length]="6"
        [hasError]="!!store.errorMessage()"
        [disabled]="store.isLoading()"
        (otpComplete)="onOtpComplete($event)"
      />

      <button class="btn-ghost" type="button" (click)="store.reset()">
        ← Quay lại đăng nhập
      </button>
    </div>
  `,
  styles: [`
    .mfa-challenge { text-align: center; }
    .mfa-icon { font-size: 48px; margin-bottom: 12px; }
    .mfa-title { font-size: 20px; font-weight: 700; color: #172B4D; margin: 0 0 8px; }
    .mfa-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 16px; }
    .alert-error {
      background: #FFEBE6;
      color: #BF2600;
      border-radius: 6px;
      padding: 10px 14px;
      font-size: 13px;
      margin: 12px 0;
    }
    .btn-ghost {
      border: none;
      background: none;
      color: #0052CC;
      font-size: 13px;
      cursor: pointer;
      margin-top: 16px;
      padding: 8px;
    }
  `],
})
export class MfaChallengeComponent {
  readonly store = inject(LoginStore);

  onOtpComplete(otp: string): void {
    this.store.verifyMfa({ otpCode: otp });
  }

  onTimerExpired(): void {
    this.store.reset();
  }
}
