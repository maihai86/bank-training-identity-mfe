import { Component } from '@angular/core';

@Component({
  selector: 'id-security-badge',
  standalone: true,
  template: `
    <div class="security-badge" role="note" aria-label="Kết nối bảo mật SSL">
      <span class="security-badge-icon" aria-hidden="true">🔒</span>
      <span>Kết nối bảo mật</span>
    </div>
  `,
  styles: [`
    .security-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 16px;
      padding: 6px 12px;
      background: rgba(0, 135, 90, 0.08);
      border-radius: 20px;
      font-size: 12px;
      color: #006644;
      font-weight: 500;
    }
  `],
})
export class SecurityBadgeComponent {}
