import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MfaSetupStore } from '../../store/mfa-setup.store';

@Component({
  selector: 'id-mfa-method-selector',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <div class="method-selector">
      <h2 class="section-title">Thiết lập xác thực 2 bước</h2>
      <p class="section-subtitle">Chọn phương thức xác thực để bảo vệ tài khoản của bạn.</p>

      <div class="method-list">
        <button class="method-card" (click)="store.selectMethod('TOTP')">
          <div class="method-icon">🔐</div>
          <div class="method-info">
            <div class="method-name">Ứng dụng Authenticator</div>
            <div class="method-desc">Google Authenticator, Authy... (khuyên dùng)</div>
          </div>
          @if (store.isTotpActive()) {
            <span class="active-badge">Đang dùng</span>
          }
          <span class="chevron">›</span>
        </button>

        <button class="method-card" (click)="store.selectMethod('SMS')">
          <div class="method-icon">💬</div>
          <div class="method-info">
            <div class="method-name">SMS OTP</div>
            <div class="method-desc">Nhận mã qua tin nhắn điện thoại</div>
          </div>
          @if (store.isSmsActive()) {
            <span class="active-badge">Đang dùng</span>
          }
          <span class="chevron">›</span>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .method-selector { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 24px; }
    .method-list { display: flex; flex-direction: column; gap: 12px; }
    .method-card {
      display: flex;
      align-items: center;
      gap: 14px;
      width: 100%;
      padding: 16px;
      border: 1px solid #DFE1E6;
      border-radius: 8px;
      background: #fff;
      cursor: pointer;
      text-align: left;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .method-card:hover { border-color: #0052CC; box-shadow: 0 0 0 3px rgba(0,82,204,0.1); }
    .method-icon { font-size: 28px; flex-shrink: 0; }
    .method-info { flex: 1; }
    .method-name { font-size: 15px; font-weight: 600; color: #172B4D; }
    .method-desc { font-size: 12px; color: #6B778C; margin-top: 2px; }
    .active-badge {
      font-size: 11px;
      font-weight: 600;
      color: #00875A;
      background: #E3FCEF;
      padding: 2px 8px;
      border-radius: 20px;
    }
    .chevron { font-size: 20px; color: #6B778C; }
  `],
})
export class MfaMethodSelectorComponent implements OnInit {
  readonly store = inject(MfaSetupStore);

  ngOnInit(): void {
    this.store.loadActiveMethods();
  }
}
