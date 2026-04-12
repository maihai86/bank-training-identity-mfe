import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LoginStore } from '../../store/login.store';
import { PkceService } from '../../../../core/auth/pkce.service';
import { DeviceFingerprintService } from '../../../../core/auth/device-fingerprint.service';

@Component({
  selector: 'id-credential-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h1 class="auth-title">Đăng nhập</h1>
    <p class="auth-subtitle">Chào mừng bạn quay lại VietDigiBank</p>

    @if (store.errorMessage()) {
      <div class="alert alert-error" role="alert">
        ⚠️ {{ store.errorMessage() }}
        @if (store.remainingAttempts() !== null) {
          <span> Còn {{ store.remainingAttempts() }} lần thử.</span>
        }
      </div>
    }

    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email</mat-label>
        <input matInput type="email" formControlName="email" placeholder="email@example.com" autocomplete="username" />
        @if (form.get('email')?.errors?.['required'] && form.get('email')?.touched) {
          <mat-error>Email là bắt buộc</mat-error>
        }
        @if (form.get('email')?.errors?.['email'] && form.get('email')?.touched) {
          <mat-error>Email không hợp lệ</mat-error>
        }
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Mật khẩu</mat-label>
        <input matInput [type]="showPassword ? 'text' : 'password'" formControlName="password" autocomplete="current-password" />
        <button mat-icon-button matSuffix type="button" (click)="showPassword = !showPassword" [attr.aria-label]="showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'">
          {{ showPassword ? '🙈' : '👁' }}
        </button>
        @if (form.get('password')?.errors?.['required'] && form.get('password')?.touched) {
          <mat-error>Mật khẩu là bắt buộc</mat-error>
        }
      </mat-form-field>

      <div class="form-options">
        <mat-checkbox formControlName="rememberDevice">Ghi nhớ đăng nhập</mat-checkbox>
        <a routerLink="/reset-password" class="forgot-link">Quên mật khẩu?</a>
      </div>

      <button
        mat-flat-button
        color="primary"
        type="submit"
        class="full-width submit-btn"
        [disabled]="store.isLoading() || form.invalid"
      >
        @if (store.isLoading()) {
          <mat-spinner diameter="20" />
        } @else {
          Đăng nhập
        }
      </button>
    </form>

    <div class="register-link">
      Chưa có tài khoản? <a routerLink="/register">Đăng ký ngay</a>
    </div>
  `,
  styles: [`
    .auth-title { font-size: 22px; font-weight: 700; color: #172B4D; margin: 0 0 4px; }
    .auth-subtitle { font-size: 14px; color: #6B778C; margin: 0 0 20px; }
    .alert-error {
      background: #FFEBE6;
      color: #BF2600;
      border: 1px solid #FFBDAD;
      border-radius: 6px;
      padding: 10px 14px;
      font-size: 13px;
      margin-bottom: 16px;
    }
    .form-options {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .forgot-link {
      font-size: 13px;
      color: #0052CC;
      text-decoration: none;
    }
    .submit-btn { height: 48px; font-size: 15px; font-weight: 600; }
    .register-link { text-align: center; font-size: 13px; color: #6B778C; margin-top: 16px; }
    .register-link a { color: #0052CC; text-decoration: none; font-weight: 500; }
  `],
})
export class CredentialFormComponent {
  readonly store = inject(LoginStore);
  private readonly fb = inject(FormBuilder);
  private readonly pkce = inject(PkceService);
  private readonly deviceFingerprint = inject(DeviceFingerprintService);

  showPassword = false;

  form = this.fb.group({
    email:          ['', [Validators.required, Validators.email]],
    password:       ['', Validators.required],
    rememberDevice: [false],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;

    const { codeChallenge } = await this.pkce.generateChallenge();
    const fingerprint = await this.deviceFingerprint.getFingerprint();
    const { email, password, rememberDevice } = this.form.getRawValue();

    this.store.login({
      email: email!,
      password: password!,
      codeChallenge,
      codeChallengeMethod: 'S256',
      deviceFingerprint: fingerprint,
      rememberDevice: rememberDevice ?? false,
    });
  }
}
