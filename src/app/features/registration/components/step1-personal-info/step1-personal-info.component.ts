import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { RegistrationStore } from '../../store/registration.store';

@Component({
  selector: 'id-step1-personal-info',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  template: `
    <h2 class="step-title">Thông tin cá nhân</h2>

    <form [formGroup]="form" (ngSubmit)="onNext()">
      <div class="name-row">
        <mat-form-field appearance="outline">
          <mat-label>Họ</mat-label>
          <input matInput formControlName="lastName" placeholder="Nguyễn" />
          @if (form.get('lastName')?.errors?.['required'] && form.get('lastName')?.touched) {
            <mat-error>Họ là bắt buộc</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Tên</mat-label>
          <input matInput formControlName="firstName" placeholder="Văn A" />
          @if (form.get('firstName')?.errors?.['required'] && form.get('firstName')?.touched) {
            <mat-error>Tên là bắt buộc</mat-error>
          }
        </mat-form-field>
      </div>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Ngày sinh</mat-label>
        <input matInput [matDatepicker]="picker" formControlName="dateOfBirth" placeholder="DD/MM/YYYY" />
        <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
        <mat-datepicker #picker></mat-datepicker>
        @if (form.get('dateOfBirth')?.errors?.['required'] && form.get('dateOfBirth')?.touched) {
          <mat-error>Ngày sinh là bắt buộc</mat-error>
        }
      </mat-form-field>

      <button mat-flat-button color="primary" type="submit" class="full-width next-btn" [disabled]="form.invalid">
        Tiếp theo →
      </button>
    </form>
  `,
  styles: [`
    .step-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 20px; }
    .name-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .next-btn { height: 48px; font-size: 15px; font-weight: 600; margin-top: 8px; }
  `],
})
export class Step1PersonalInfoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(RegistrationStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  form = this.fb.group({
    lastName:    ['', Validators.required],
    firstName:   ['', Validators.required],
    dateOfBirth: [null as Date | null, Validators.required],
  });

  onNext(): void {
    if (this.form.invalid) return;
    const { lastName, firstName, dateOfBirth } = this.form.getRawValue();
    this.store.saveStep(1, {
      lastName: lastName!,
      firstName: firstName!,
      dateOfBirth: (dateOfBirth as Date).toISOString().split('T')[0],
    });
    this.router.navigate(['../contact-info'], { relativeTo: this.route });
  }
}
