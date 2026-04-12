import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MfaSetupStore } from '../../store/mfa-setup.store';

type SmsStep = 'enter_phone' | 'verify_otp';

@Component({
  selector: 'id-sms-otp-setup',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="sms-setup">
      <h2 class="section-title">Thiết lập SMS OTP</h2>

      @if (step() === 'enter_phone') {
        <p class="section-subtitle">Nhập số điện thoại để nhận mã OTP khi đăng nhập.</p>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Số điện thoại</mat-label>
          <input matInput [formControl]="phoneForm.controls.phone"
                 type="tel" placeholder="+84 xxx xxx xxx"
                 inputmode="tel" autocomplete="tel" />
          @if (phoneForm.controls.phone.hasError('required')) {
            <mat-error>Vui lòng nhập số điện thoại</mat-error>
          }
          @if (phoneForm.controls.phone.hasError('pattern')) {
            <mat-error>Số điện thoại không hợp lệ</mat-error>
          }
        </mat-form-field>

        @if (store.errorMessage()) {
          <div class="alert-error">{{ store.errorMessage() }}</div>
        }

        <button
          mat-flat-button
          color="primary"
          class="full-width"
          [disabled]="phoneForm.invalid || store.isLoading()"
          (click)="sendOtp()"
        >
          {{ store.isLoading() ? 'Đang gửi OTP...' : 'Gửi mã OTP' }}
        </button>
      } @else {
        <p class="section-subtitle">
          Nhập mã OTP đã được gửi đến <strong>{{ store.maskedPhone() }}</strong>
        </p>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Mã OTP</mat-label>
          <input matInput [formControl]="otpForm.controls.otp"
                 maxlength="6" inputmode="numeric"
                 placeholder="000000" autocomplete="one-time-code" />
          @if (otpForm.controls.otp.hasError('pattern')) {
            <mat-error>Mã gồm 6 chữ số</mat-error>
          }
        </mat-form-field>

        @if (store.errorMessage()) {
          <div class="alert-error">{{ store.errorMessage() }}</div>
        }

        <div class="actions">
          <button mat-stroked-button (click)="step.set('enter_phone')">Đổi số điện thoại</button>
          <button
            mat-flat-button
            color="primary"
            [disabled]="otpForm.invalid || store.isLoading()"
            (click)="verify()"
          >
            {{ store.isLoading() ? 'Đang xác nhận...' : 'Xác nhận →' }}
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .sms-setup { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-bottom: 12px;
    }
    .actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 4px; }
  `],
})
export class SmsOtpSetupComponent {
  readonly store = inject(MfaSetupStore);
  private readonly fb = inject(FormBuilder);

  step = signal<SmsStep>('enter_phone');

  phoneForm = this.fb.group({
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{9,15}$/)]],
  });

  otpForm = this.fb.group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  sendOtp(): void {
    if (this.phoneForm.invalid) return;
    this.store.startSmsEnroll({ phoneNumber: this.phoneForm.value.phone! });
    // Advance to OTP step after API call succeeds (tracked via maskedPhone)
    const sub = setInterval(() => {
      if (this.store.maskedPhone()) {
        this.step.set('verify_otp');
        clearInterval(sub);
      }
    }, 200);
  }

  verify(): void {
    if (this.otpForm.invalid) return;
    this.store.verifySms({ otpCode: this.otpForm.value.otp! });
  }
}
