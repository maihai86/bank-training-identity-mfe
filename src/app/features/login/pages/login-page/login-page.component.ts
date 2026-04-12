import { Component, inject } from '@angular/core';
import { LoginStore } from '../../store/login.store';
import { CredentialFormComponent } from '../../components/credential-form/credential-form.component';
import { MfaChallengeComponent } from '../../components/mfa-challenge/mfa-challenge.component';
import { TrustedDevicePromptComponent } from '../../components/trusted-device-prompt/trusted-device-prompt.component';
import { SecurityBadgeComponent } from '../../../../shared/components/security-badge/security-badge.component';

@Component({
  selector: 'id-login-page',
  standalone: true,
  imports: [
    CredentialFormComponent,
    MfaChallengeComponent,
    TrustedDevicePromptComponent,
    SecurityBadgeComponent,
  ],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <!-- Brand header -->
        <div class="brand-header">
          <div class="brand-logo">V</div>
          <span class="brand-name">VietDigiBank</span>
        </div>

        <!-- Phase: Credential form (idle / loading / error) -->
        @if (!store.isMfaPending() && store.phase() !== 'trust_device_prompt') {
          <id-credential-form />
        }

        <!-- Phase: MFA Challenge -->
        @if (store.isMfaPending()) {
          <id-mfa-challenge />
        }

        <!-- Phase: Trust Device Prompt -->
        @if (store.phase() === 'trust_device_prompt') {
          <id-trusted-device-prompt />
        }
      </div>

      <id-security-badge />
    </div>
  `,
  styles: [`
    .brand-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 32px;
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
      font-size: 16px;
    }
    .brand-name {
      font-size: 16px;
      font-weight: 700;
      color: #172B4D;
    }
  `],
})
export class LoginPageComponent {
  readonly store = inject(LoginStore);
}
