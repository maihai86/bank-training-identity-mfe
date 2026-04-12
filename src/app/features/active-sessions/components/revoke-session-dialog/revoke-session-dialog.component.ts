import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'id-revoke-session-dialog',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <div class="dialog-backdrop" (click)="cancelled.emit()">
      <div class="dialog" role="dialog" aria-modal="true"
           aria-labelledby="dialog-title" (click)="$event.stopPropagation()">
        <h3 id="dialog-title">Kết thúc phiên đăng nhập?</h3>
        <p>
          @if (isCurrent()) {
            Đây là phiên hiện tại của bạn. Kết thúc phiên này sẽ đăng xuất ngay lập tức.
          } @else {
            Phiên đăng nhập này sẽ bị kết thúc và thiết bị đó sẽ bị đăng xuất.
          }
        </p>
        <div class="dialog-actions">
          <button mat-stroked-button (click)="cancelled.emit()">Hủy</button>
          <button mat-flat-button color="warn" (click)="confirmed.emit()">
            Kết thúc phiên
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-backdrop {
      position: fixed; inset: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      max-width: 360px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
    }
    h3 { font-size: 16px; font-weight: 700; color: #172B4D; margin: 0 0 10px; }
    p { font-size: 13px; color: #6B778C; margin: 0 0 20px; line-height: 1.6; }
    .dialog-actions { display: flex; gap: 10px; justify-content: flex-end; }
  `],
})
export class RevokeSessionDialogComponent {
  /** True when this dialog is for the user's own current session. */
  isCurrent = input(false);

  confirmed = output<void>();
  cancelled = output<void>();
}
