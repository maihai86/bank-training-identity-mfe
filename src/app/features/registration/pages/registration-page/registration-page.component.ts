import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { RegistrationStore } from '../../store/registration.store';
import { StepIndicatorComponent, Step } from '../../../../shared/components/step-indicator/step-indicator.component';
import { SecurityBadgeComponent } from '../../../../shared/components/security-badge/security-badge.component';

const STEPS: Step[] = [
  { label: 'Cá nhân' },
  { label: 'Liên lạc' },
  { label: 'Bảo mật' },
];

@Component({
  selector: 'id-registration-page',
  standalone: true,
  imports: [RouterOutlet, RouterLink, StepIndicatorComponent, SecurityBadgeComponent],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="brand-header">
          <div class="brand-logo">V</div>
          <span class="brand-name">VietDigiBank</span>
        </div>

        <id-step-indicator [steps]="steps" [activeStep]="activeStep()" />

        <router-outlet />

        <div class="login-link">
          Đã có tài khoản? <a routerLink="/login">Đăng nhập</a>
        </div>
      </div>
      <id-security-badge />
    </div>
  `,
  styles: [`
    .brand-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 24px;
    }
    .brand-logo {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background: #0052CC;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 700;
    }
    .brand-name { font-size: 16px; font-weight: 700; color: #172B4D; }
    .login-link { text-align: center; font-size: 13px; color: #6B778C; margin-top: 20px; }
    .login-link a { color: #0052CC; text-decoration: none; font-weight: 500; }
  `],
})
export class RegistrationPageComponent {
  readonly steps = STEPS;
  private readonly store = inject(RegistrationStore);

  activeStep(): number {
    return this.store.completedStep() + 1;
  }
}
