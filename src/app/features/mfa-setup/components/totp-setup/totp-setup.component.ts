import { Component, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MfaSetupStore } from '../../store/mfa-setup.store';

@Component({
  selector: 'id-totp-setup',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="totp-setup">
      <h2 class="section-title">Cài đặt Authenticator App</h2>

      <ol class="steps">
        <li>Tải ứng dụng <strong>Google Authenticator</strong> hoặc <strong>Authy</strong> về điện thoại.</li>
        <li>Chọn "Thêm tài khoản" → "Quét mã QR".</li>
        <li>Quét mã QR bên dưới:</li>
      </ol>

      @if (store.totpUri()) {
        <div class="qr-container">
          <!-- QR code placeholder — sẽ dùng angularx-qrcode trong production -->
          <div class="qr-placeholder" [title]="store.totpUri()!">
            <span class="qr-icon">📱</span>
            <span class="qr-text">QR Code</span>
          </div>
        </div>
      } @else if (store.isLoading()) {
        <div class="qr-skeleton"></div>
      }

      @if (store.totpSecretKey()) {
        <div class="secret-section">
          <button type="button" class="toggle-secret" (click)="showSecret.set(!showSecret())">
            {{ showSecret() ? 'Ẩn khóa thủ công' : 'Nhập khóa thủ công' }}
          </button>
          @if (showSecret()) {
            <div class="secret-key">{{ store.totpSecretKey() }}</div>
          }
        </div>
      }

      <p class="verify-label">Nhập mã 6 chữ số từ ứng dụng để xác nhận:</p>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Mã xác thực</mat-label>
        <input matInput [formControl]="otpControl" maxlength="6" inputmode="numeric"
               placeholder="000000" autocomplete="one-time-code" />
        @if (otpControl.hasError('pattern')) {
          <mat-error>Mã gồm 6 chữ số</mat-error>
        }
      </mat-form-field>

      @if (store.errorMessage()) {
        <div class="alert-error">{{ store.errorMessage() }}</div>
      }

      <button
        mat-flat-button
        color="primary"
        class="full-width"
        [disabled]="otpControl.invalid || store.isLoading()"
        (click)="verify()"
      >
        {{ store.isLoading() ? 'Đang xác nhận...' : 'Xác nhận →' }}
      </button>
    </div>
  `,
  styles: [`
    .totp-setup { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 16px; }
    .steps { font-size: 14px; color: #172B4D; padding-left: 20px; margin: 0 0 20px; line-height: 1.8; }
    .qr-container { display: flex; justify-content: center; margin-bottom: 16px; }
    .qr-placeholder {
      width: 160px; height: 160px;
      border: 2px dashed #DFE1E6;
      border-radius: 8px;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      gap: 8px; color: #6B778C;
    }
    .qr-icon { font-size: 40px; }
    .qr-text { font-size: 12px; }
    .qr-skeleton {
      width: 160px; height: 160px;
      background: linear-gradient(90deg, #F4F5F7 25%, #e8e8e8 50%, #F4F5F7 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 8px;
      margin: 0 auto 16px;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
    .secret-section { margin-bottom: 16px; }
    .toggle-secret {
      background: none; border: none;
      color: #0052CC; font-size: 13px;
      cursor: pointer; text-decoration: underline; padding: 0;
    }
    .secret-key {
      font-family: monospace;
      font-size: 14px;
      letter-spacing: 2px;
      background: #F4F5F7;
      padding: 8px 12px;
      border-radius: 4px;
      margin-top: 8px;
      word-break: break-all;
    }
    .verify-label { font-size: 13px; color: #172B4D; margin: 0 0 12px; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-bottom: 12px;
    }
  `],
})
export class TotpSetupComponent implements OnInit {
  readonly store = inject(MfaSetupStore);
  showSecret = signal(false);

  readonly otpControl = new FormControl('', [
    Validators.required,
    Validators.pattern(/^\d{6}$/),
  ]);

  ngOnInit(): void {
    this.store.startTotpEnroll();
  }

  verify(): void {
    if (this.otpControl.invalid) return;
    this.store.verifyTotp({ otpCode: this.otpControl.value! });
  }
}
