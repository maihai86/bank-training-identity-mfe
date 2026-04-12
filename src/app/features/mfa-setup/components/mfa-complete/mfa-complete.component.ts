import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'id-mfa-complete',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <div class="complete-container">
      <div class="success-icon">🛡️</div>
      <h2>Xác thực 2 bước đã được bật!</h2>
      <p>Tài khoản của bạn đã được bảo vệ thêm một lớp bảo mật.</p>
      <button mat-flat-button color="primary" class="full-width" (click)="toDashboard()">
        Về trang chủ →
      </button>
    </div>
  `,
  styles: [`
    .complete-container { text-align: center; padding: 16px 0; }
    .success-icon { font-size: 64px; margin-bottom: 16px; }
    h2 { font-size: 20px; font-weight: 700; color: #172B4D; margin-bottom: 8px; }
    p { font-size: 14px; color: #6B778C; margin-bottom: 24px; }
  `],
})
export class MfaCompleteComponent {
  private readonly router = inject(Router);

  toDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
