import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ResetCredentialsStore } from '../../store/reset-credentials.store';

@Component({
  selector: 'id-initiate-reset',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <div class="initiate-reset">
      <h2 class="section-title">Quên mật khẩu</h2>
      <p class="section-subtitle">Nhập email hoặc số điện thoại đã đăng ký để nhận mã xác thực.</p>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email hoặc số điện thoại</mat-label>
        <input matInput [formControl]="form.controls.identifier"
               type="text" autocomplete="username" />
        @if (form.controls.identifier.hasError('required')) {
          <mat-error>Vui lòng nhập email hoặc số điện thoại</mat-error>
        }
      </mat-form-field>

      @if (store.errorMessage()) {
        <div class="alert-error">{{ store.errorMessage() }}</div>
      }

      <button
        mat-flat-button
        color="primary"
        class="full-width submit-btn"
        [disabled]="form.invalid || store.isLoading()"
        (click)="submit()"
      >
        {{ store.isLoading() ? 'Đang gửi...' : 'Gửi mã OTP →' }}
      </button>

      <p class="back-link">
        <a routerLink="/auth/login">← Quay lại đăng nhập</a>
      </p>
    </div>
  `,
  styles: [`
    .initiate-reset { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .submit-btn { height: 48px; font-size: 15px; font-weight: 600; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-bottom: 12px;
    }
    .back-link { text-align: center; font-size: 13px; margin-top: 16px; }
    .back-link a { color: #0052CC; text-decoration: none; }
    .back-link a:hover { text-decoration: underline; }
  `],
})
export class InitiateResetComponent {
  readonly store = inject(ResetCredentialsStore);
  private readonly fb = inject(FormBuilder);

  form = this.fb.group({
    identifier: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.store.initiateReset({ identifier: this.form.value.identifier! });
  }
}
