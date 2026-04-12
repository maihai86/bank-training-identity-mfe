import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { ResetCredentialsStore } from '../../store/reset-credentials.store';
import { passwordPolicyValidator, calculatePasswordStrength } from '../../../../shared/validators/password-policy.validator';

function passwordsMatchValidator(control: AbstractControl) {
  const parent = control.parent;
  if (!parent) return null;
  const password = parent.get('password')?.value;
  return control.value === password ? null : { mismatch: true };
}

@Component({
  selector: 'id-new-password-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <div class="new-password-form">
      <h2 class="section-title">Đặt mật khẩu mới</h2>
      <p class="section-subtitle">Mật khẩu phải dài ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</p>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Mật khẩu mới</mat-label>
        <input matInput [formControl]="form.controls.password"
               [type]="showPassword ? 'text' : 'password'"
               autocomplete="new-password" />
        <button mat-icon-button matSuffix type="button"
                (click)="showPassword = !showPassword">
          <mat-icon>{{ showPassword ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
        @if (form.controls.password.errors?.['minlength']) {
          <mat-error>Tối thiểu 8 ký tự</mat-error>
        }
        @if (form.controls.password.errors?.['passwordPolicy']) {
          <mat-error>Cần có chữ hoa, chữ thường, số và ký tự đặc biệt</mat-error>
        }
      </mat-form-field>

      @if (form.controls.password.value) {
        @let strength = passwordStrength();
        <div class="strength-bar">
          <div class="strength-fill" [style.width.%]="strength.score * 25" [style.background]="strength.color"></div>
        </div>
        <p class="strength-label" [style.color]="strength.color">{{ strength.label }}</p>
      }

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Xác nhận mật khẩu</mat-label>
        <input matInput [formControl]="form.controls.confirmPassword"
               [type]="showPassword ? 'text' : 'password'"
               autocomplete="new-password" />
        @if (form.controls.confirmPassword.hasError('mismatch')) {
          <mat-error>Mật khẩu không khớp</mat-error>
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
        {{ store.isLoading() ? 'Đang lưu...' : 'Xác nhận đặt lại mật khẩu →' }}
      </button>
    </div>
  `,
  styles: [`
    .new-password-form { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .strength-bar {
      height: 4px; background: #DFE1E6; border-radius: 2px;
      margin-bottom: 4px; overflow: hidden;
    }
    .strength-fill { height: 100%; border-radius: 2px; transition: width 300ms ease, background 300ms ease; }
    .strength-label { font-size: 12px; margin: 0 0 16px; }
    .submit-btn { height: 48px; font-size: 15px; font-weight: 600; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-bottom: 12px;
    }
  `],
})
export class NewPasswordFormComponent {
  readonly store = inject(ResetCredentialsStore);
  private readonly fb = inject(FormBuilder);

  showPassword = false;

  form = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(8), passwordPolicyValidator()]],
    confirmPassword: ['', [Validators.required, passwordsMatchValidator]],
  });

  passwordStrength() {
    return calculatePasswordStrength(this.form.controls.password.value ?? '');
  }

  submit(): void {
    if (this.form.invalid) return;
    this.store.setNewPassword({ newPassword: this.form.value.password! });
  }
}
