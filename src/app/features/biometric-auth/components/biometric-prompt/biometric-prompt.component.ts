import { Component, inject, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { WebAuthnService } from '../../services/webauthn.service';
import { TokenStore } from '../../../../core/auth/token.store';

type PromptState = 'idle' | 'authenticating' | 'success' | 'error' | 'unsupported';

@Component({
  selector: 'id-biometric-prompt',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="biometric-prompt">
      @switch (state()) {
        @case ('unsupported') {
          <div class="alert-error">
            Thiết bị không hỗ trợ xác thực sinh trắc học.
          </div>
          <button mat-stroked-button (click)="fallback.emit()">
            Dùng phương thức khác
          </button>
        }
        @case ('authenticating') {
          <div class="loading-state">
            <mat-spinner diameter="48" />
            <p>Đang xác thực sinh trắc học...</p>
          </div>
        }
        @case ('success') {
          <div class="success-state">
            <div class="success-icon">✅</div>
            <p>Xác thực thành công!</p>
          </div>
        }
        @case ('error') {
          <div class="alert-error">{{ errorMessage() }}</div>
          <div class="error-actions">
            <button mat-stroked-button (click)="retry()">Thử lại</button>
            <button mat-button (click)="fallback.emit()">Dùng mật khẩu</button>
          </div>
        }
        @default {
          <div class="prompt-idle">
            <div class="biometric-icon">🔑</div>
            <h3>Đăng nhập bằng sinh trắc học</h3>
            <p>Sử dụng vân tay hoặc nhận diện khuôn mặt để đăng nhập nhanh.</p>
            <button mat-flat-button color="primary" class="full-width" (click)="authenticate()">
              Xác thực ngay
            </button>
            <button mat-button class="full-width" (click)="fallback.emit()">
              Dùng mật khẩu
            </button>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .biometric-prompt { text-align: center; }
    .prompt-idle { }
    .biometric-icon { font-size: 56px; margin-bottom: 16px; }
    h3 { font-size: 18px; font-weight: 700; color: #172B4D; margin-bottom: 8px; }
    p { font-size: 13px; color: #6B778C; margin-bottom: 20px; }
    .loading-state {
      display: flex; flex-direction: column;
      align-items: center; gap: 16px;
      padding: 24px 0;
    }
    .loading-state p { margin: 0; color: #6B778C; font-size: 14px; }
    .success-state { padding: 24px 0; }
    .success-icon { font-size: 56px; margin-bottom: 12px; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-bottom: 12px;
    }
    .error-actions { display: flex; gap: 10px; justify-content: center; }
  `],
})
export class BiometricPromptComponent {
  private readonly webAuthn = inject(WebAuthnService);
  private readonly tokenStore = inject(TokenStore);
  private readonly router = inject(Router);

  fallback = output();

  state = signal<PromptState>('idle');
  errorMessage = signal('');

  ngOnInit(): void {
    if (!this.webAuthn.isSupported) {
      this.state.set('unsupported');
    }
  }

  async authenticate(): Promise<void> {
    this.state.set('authenticating');
    try {
      const options = await this.webAuthn.getAuthOptions().toPromise();
      if (!options) throw new Error('NO_OPTIONS');

      const credential = await this.webAuthn.authenticate(options);
      const tokens = await this.webAuthn.verifyAuthentication(credential).toPromise();

      if (tokens) {
        this.tokenStore.setTokens({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          expiresIn: 300,
        });
        this.state.set('success');
        this.router.navigate(['/dashboard']);
      }
    } catch {
      this.state.set('error');
      this.errorMessage.set('Xác thực sinh trắc học thất bại. Vui lòng thử lại.');
    }
  }

  retry(): void {
    this.state.set('idle');
    this.errorMessage.set('');
  }
}
