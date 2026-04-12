import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'id-reset-complete',
  standalone: true,
  imports: [RouterLink, MatButtonModule],
  template: `
    <div class="complete-container">
      <div class="success-icon">✅</div>
      <h2>Đặt lại mật khẩu thành công!</h2>
      <p>Mật khẩu của bạn đã được cập nhật. Vui lòng đăng nhập lại.</p>
      <a mat-flat-button color="primary" class="full-width" routerLink="/auth/login">
        Đăng nhập →
      </a>
    </div>
  `,
  styles: [`
    .complete-container { text-align: center; padding: 16px 0; }
    .success-icon { font-size: 64px; margin-bottom: 16px; }
    h2 { font-size: 20px; font-weight: 700; color: #172B4D; margin-bottom: 8px; }
    p { font-size: 14px; color: #6B778C; margin-bottom: 24px; }
  `],
})
export class ResetCompleteComponent {}
