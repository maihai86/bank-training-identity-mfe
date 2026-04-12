import { Component, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

/**
 * Shown when WebAuthn is unavailable (unsupported browser/device) or the
 * user explicitly chooses to fall back to password-based login.
 */
@Component({
  selector: 'id-biometric-fallback',
  standalone: true,
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="fallback-container">
      <div class="fallback-icon" aria-hidden="true">🔒</div>

      <h2 class="fallback-title">Xác thực sinh trắc học không khả dụng</h2>
      <p class="fallback-description">
        Thiết bị hoặc trình duyệt của bạn không hỗ trợ xác thực sinh trắc học,
        hoặc bạn chưa đăng ký phương thức này.
      </p>

      <div class="fallback-actions">
        <a
          mat-flat-button
          color="primary"
          routerLink="/auth/login"
          class="full-width"
        >
          Đăng nhập bằng mật khẩu
        </a>

        <button
          mat-stroked-button
          class="full-width"
          (click)="dismissed.emit()"
        >
          Quay lại
        </button>
      </div>
    </div>
  `,
  styles: [`
    .fallback-container {
      text-align: center;
      padding: 8px 0;
    }
    .fallback-icon {
      font-size: 52px;
      line-height: 1;
      margin-bottom: 16px;
    }
    .fallback-title {
      font-size: 18px;
      font-weight: 700;
      color: #172B4D;
      margin: 0 0 10px;
    }
    .fallback-description {
      font-size: 13px;
      color: #6B778C;
      line-height: 1.6;
      margin: 0 0 24px;
    }
    .fallback-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .full-width {
      width: 100%;
      height: 48px;
      font-size: 15px;
      font-weight: 600;
    }
  `],
})
export class BiometricFallbackComponent {
  /** Emitted when the user clicks "Quay lại" to dismiss the fallback view. */
  dismissed = output<void>();
}
