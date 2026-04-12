import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { RegistrationStore } from '../../store/registration.store';
import { PasswordStrengthComponent } from '../../../../shared/components/password-strength/password-strength.component';
import { passwordPolicyValidator } from '../../../../shared/validators/password-policy.validator';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm  = control.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordsMismatch: true };
}

@Component({
  selector: 'id-step3-credentials',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    PasswordStrengthComponent,
  ],
  template: `
    <h2 class="step-title">Tạo mật khẩu</h2>

    @if (store.errorMessage()) {
      <div class="alert-error" role="alert">
        ⚠️ {{ store.errorMessage() }}
        @if (store.errorCode() === 'EMAIL_EXISTS') {
          <a routerLink="/login">Đăng nhập ngay →</a>
        }
      </div>
    }

    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Mật khẩu</mat-label>
        <input
          matInput
          [type]="showPassword() ? 'text' : 'password'"
          formControlName="password"
          autocomplete="new-password"
          (input)="onPasswordInput($event)"
        />
        <button mat-icon-button matSuffix type="button" (click)="showPassword.set(!showPassword())">
          {{ showPassword() ? '🙈' : '👁' }}
        </button>
      </mat-form-field>

      <id-password-strength [password]="passwordValue()" />

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Xác nhận mật khẩu</mat-label>
        <input matInput [type]="showPassword() ? 'text' : 'password'" formControlName="confirmPassword" autocomplete="new-password" />
        @if (form.errors?.['passwordsMismatch'] && form.get('confirmPassword')?.touched) {
          <mat-error>Mật khẩu không khớp</mat-error>
        }
      </mat-form-field>

      <mat-checkbox formControlName="agreedToTerms" class="terms-checkbox">
        Tôi đồng ý với <a href="/terms" target="_blank">Điều khoản sử dụng</a> và
        <a href="/privacy" target="_blank">Chính sách bảo mật</a>
      </mat-checkbox>

      <div class="btn-row">
        <button mat-stroked-button type="button" (click)="goBack()">← Quay lại</button>
        <button
          mat-flat-button
          color="primary"
          type="submit"
          [disabled]="form.invalid || store.isSubmitting()"
        >
          @if (store.isSubmitting()) {
            <mat-spinner diameter="20" />
          } @else {
            Đăng ký
          }
        </button>
      </div>
    </form>
  `,
  styles: [`
    .step-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 20px; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border: 1px solid #FFBDAD; border-radius: 6px;
      padding: 10px 14px; font-size: 13px; margin-bottom: 16px;
    }
    .alert-error a { color: #BF2600; font-weight: 600; margin-left: 4px; }
    .terms-checkbox { margin: 12px 0; font-size: 13px; }
    .btn-row { display: flex; gap: 12px; margin-top: 16px; }
    .btn-row button { flex: 1; height: 48px; font-size: 15px; font-weight: 600; }
  `],
})
export class Step3CredentialsComponent {
  readonly store = inject(RegistrationStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  showPassword = signal(false);
  passwordValue = signal('');

  form = this.fb.group(
    {
      password:        ['', [Validators.required, passwordPolicyValidator()]],
      confirmPassword: ['', Validators.required],
      agreedToTerms:   [false, Validators.requiredTrue],
    },
    { validators: passwordsMatchValidator }
  );

  onPasswordInput(event: Event): void {
    this.passwordValue.set((event.target as HTMLInputElement).value);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const { password, agreedToTerms } = this.form.getRawValue();
    this.store.saveStep(3, { password: password!, agreedToTerms: agreedToTerms! });
    this.store.submit();
  }

  goBack(): void {
    this.router.navigate(['../contact-info'], { relativeTo: this.route });
  }
}
