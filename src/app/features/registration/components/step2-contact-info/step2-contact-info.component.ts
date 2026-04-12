import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { RegistrationStore } from '../../store/registration.store';
import { phoneVnValidator } from '../../../../shared/validators/phone-vn.validator';

@Component({
  selector: 'id-step2-contact-info',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 class="step-title">Thông tin liên lạc</h2>

    <form [formGroup]="form" (ngSubmit)="onNext()">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Email</mat-label>
        <input matInput type="email" formControlName="email" placeholder="email@example.com" />
        @if (form.get('email')?.errors?.['required'] && form.get('email')?.touched) {
          <mat-error>Email là bắt buộc</mat-error>
        }
        @if (form.get('email')?.errors?.['email'] && form.get('email')?.touched) {
          <mat-error>Email không hợp lệ</mat-error>
        }
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Số điện thoại</mat-label>
        <span matTextPrefix>+84&nbsp;</span>
        <input matInput type="tel" formControlName="phoneNumber" placeholder="912 345 678" />
        @if (form.get('phoneNumber')?.errors?.['required'] && form.get('phoneNumber')?.touched) {
          <mat-error>Số điện thoại là bắt buộc</mat-error>
        }
        @if (form.get('phoneNumber')?.errors?.['phoneVn'] && form.get('phoneNumber')?.touched) {
          <mat-error>Số điện thoại không hợp lệ (VD: 0912345678)</mat-error>
        }
      </mat-form-field>

      <div class="btn-row">
        <button mat-stroked-button type="button" (click)="goBack()">← Quay lại</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Tiếp theo →</button>
      </div>
    </form>
  `,
  styles: [`
    .step-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 20px; }
    .btn-row { display: flex; gap: 12px; margin-top: 8px; }
    .btn-row button { flex: 1; height: 48px; font-size: 15px; font-weight: 600; }
  `],
})
export class Step2ContactInfoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(RegistrationStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  form = this.fb.group({
    email:       ['', [Validators.required, Validators.email]],
    phoneNumber: ['', [Validators.required, phoneVnValidator()]],
  });

  onNext(): void {
    if (this.form.invalid) return;
    const { email, phoneNumber } = this.form.getRawValue();
    const normalized = phoneNumber!.replace(/^0/, '+84');
    this.store.saveStep(2, { email: email!, phoneNumber: normalized });
    this.router.navigate(['../credentials'], { relativeTo: this.route });
  }

  goBack(): void {
    this.router.navigate(['../personal-info'], { relativeTo: this.route });
  }
}
