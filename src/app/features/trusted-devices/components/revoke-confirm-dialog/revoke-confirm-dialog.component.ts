import { Component, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'id-revoke-confirm-dialog',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <div class="dialog-backdrop" (click)="cancelled.emit()">
      <div class="dialog" role="dialog" aria-modal="true"
           aria-labelledby="dialog-title" (click)="$event.stopPropagation()">
        <h3 id="dialog-title">Thu hồi thiết bị?</h3>
        <p>Thiết bị này sẽ phải xác thực lại khi đăng nhập. Thao tác không thể hoàn tác.</p>
        <div class="dialog-actions">
          <button mat-stroked-button (click)="cancelled.emit()">Hủy</button>
          <button mat-flat-button color="warn" (click)="confirmed.emit()">Thu hồi</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-backdrop {
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000;
    }
    .dialog {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      max-width: 360px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
    h3 { font-size: 16px; font-weight: 700; color: #172B4D; margin: 0 0 10px; }
    p { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .dialog-actions { display: flex; gap: 10px; justify-content: flex-end; }
  `],
})
export class RevokeConfirmDialogComponent {
  confirmed = output();
  cancelled = output();
}
