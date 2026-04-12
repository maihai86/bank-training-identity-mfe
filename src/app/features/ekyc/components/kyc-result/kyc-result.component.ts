import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { EkycStore } from '../../store/ekyc.store';

@Component({
  selector: 'id-kyc-result',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    @switch (store.currentStep()) {
      @case ('approved') {
        <div class="result approved">
          <div class="result-icon">✅</div>
          <h2>Xác minh thành công!</h2>
          <p>Tài khoản của bạn đã được xác minh đầy đủ.</p>
          <ul class="feature-list">
            <li>Chuyển khoản lên 500 triệu/ngày</li>
            <li>Mở tài khoản tiết kiệm</li>
            <li>Đăng ký thẻ tín dụng</li>
          </ul>
          <button mat-flat-button color="primary" class="full-width" (click)="toDashboard()">
            Về trang chủ →
          </button>
        </div>
      }
      @case ('pending') {
        <div class="result pending">
          <div class="result-icon">⏳</div>
          <h2>Đang xem xét</h2>
          <p>Hồ sơ của bạn đang được kiểm tra thủ công. Thường trong vòng 24 giờ làm việc.</p>
          <button mat-stroked-button class="full-width" (click)="toDashboard()">
            Tiếp tục với tài khoản hạn chế
          </button>
        </div>
      }
      @case ('rejected') {
        <div class="result rejected">
          <div class="result-icon">❌</div>
          <h2>Xác minh chưa thành công</h2>
          @if (store.rejectionReasons().length > 0) {
            <ul class="rejection-reasons">
              @for (reason of store.rejectionReasons(); track reason) {
                <li>{{ reason }}</li>
              }
            </ul>
          }
          <button mat-flat-button color="warn" class="full-width" (click)="retry()">
            Thử lại
          </button>
        </div>
      }
    }
  `,
  styles: [`
    .result { text-align: center; }
    .result-icon { font-size: 64px; margin-bottom: 16px; }
    h2 { font-size: 20px; font-weight: 700; color: #172B4D; margin-bottom: 8px; }
    p { font-size: 14px; color: #6B778C; margin-bottom: 20px; }
    .feature-list { text-align: left; list-style: none; padding: 0; margin-bottom: 24px; }
    .feature-list li { padding: 6px 0; font-size: 14px; color: #172B4D; }
    .feature-list li::before { content: '✓ '; color: #00875A; font-weight: 700; }
    .rejection-reasons { text-align: left; color: #BF2600; font-size: 13px; margin-bottom: 20px; }
  `],
})
export class KycResultComponent {
  readonly store = inject(EkycStore);
  private readonly router = inject(Router);

  toDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  retry(): void {
    this.router.navigate(['/auth/kyc/document-upload']);
  }
}
