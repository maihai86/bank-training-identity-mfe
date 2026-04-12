import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EkycStore } from '../../store/ekyc.store';
import { StepIndicatorComponent, Step } from '../../../../shared/components/step-indicator/step-indicator.component';
import { SecurityBadgeComponent } from '../../../../shared/components/security-badge/security-badge.component';

const EKYC_STEPS: Step[] = [
  { label: 'Tài liệu' },
  { label: 'Khuôn mặt' },
  { label: 'Kiểm tra' },
  { label: 'Kết quả' },
];

const STEP_MAP: Record<string, number> = {
  document_upload: 1,
  liveness: 2,
  review: 3,
  pending: 4,
  approved: 4,
  rejected: 4,
};

@Component({
  selector: 'id-ekyc-wizard-page',
  standalone: true,
  imports: [RouterOutlet, StepIndicatorComponent, SecurityBadgeComponent],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="brand-header">
          <div class="brand-logo">V</div>
          <span class="brand-name">VietDigiBank</span>
        </div>

        <id-step-indicator [steps]="steps" [activeStep]="activeStep()" />

        @if (store.errorMessage()) {
          <div class="alert-error" role="alert">⚠️ {{ store.errorMessage() }}</div>
        }

        <router-outlet />
      </div>
      <id-security-badge />
    </div>
  `,
  styles: [`
    .brand-header { display: flex; align-items: center; gap: 10px; margin-bottom: 24px; }
    .brand-logo {
      width: 36px; height: 36px; border-radius: 8px;
      background: #0052CC; display: flex; align-items: center;
      justify-content: center; color: #fff; font-weight: 700;
    }
    .brand-name { font-size: 16px; font-weight: 700; color: #172B4D; }
    .alert-error {
      background: #FFEBE6; color: #BF2600; border: 1px solid #FFBDAD;
      border-radius: 6px; padding: 10px 14px; font-size: 13px; margin-bottom: 16px;
    }
  `],
})
export class EkycWizardPageComponent implements OnInit {
  readonly store = inject(EkycStore);
  readonly steps = EKYC_STEPS;

  activeStep(): number {
    return STEP_MAP[this.store.currentStep()] ?? 1;
  }

  ngOnInit(): void {
    if (!this.store.kycCaseId()) {
      this.store.initKycCase();
    }
  }
}
