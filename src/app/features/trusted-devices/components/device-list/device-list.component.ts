import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { TrustedDevicesStore } from '../../store/trusted-devices.store';
import { DeviceCardComponent } from '../device-card/device-card.component';
import { RevokeConfirmDialogComponent } from '../revoke-confirm-dialog/revoke-confirm-dialog.component';

@Component({
  selector: 'id-device-list',
  standalone: true,
  imports: [MatButtonModule, DeviceCardComponent, RevokeConfirmDialogComponent],
  template: `
    <section>
      <div class="section-header">
        <div>
          <h2 class="section-title">Thiết bị tin cậy</h2>
          <p class="section-subtitle">
            Các thiết bị này có thể đăng nhập mà không cần xác thực 2 bước.
            Thu hồi ngay nếu bạn không nhận ra thiết bị nào.
          </p>
        </div>
        @if (store.devices().length > 1) {
          <button mat-stroked-button color="warn" (click)="store.revokeAll()">
            Thu hồi tất cả
          </button>
        }
      </div>

      @if (store.isLoading() && store.devices().length === 0) {
        <div class="skeleton-list" aria-busy="true">
          @for (i of [1, 2, 3]; track i) {
            <div class="skeleton-card"></div>
          }
        </div>
      } @else if (store.devices().length === 0) {
        <div class="empty-state">
          <p>Chưa có thiết bị tin cậy nào.</p>
        </div>
      } @else {
        <ul class="device-list" role="list">
          @for (device of store.devices(); track device.id) {
            <li>
              <id-device-card
                [device]="device"
                (revokeRequested)="store.confirmRevoke($event)"
              />
            </li>
          }
        </ul>
      }

      @if (store.errorMessage()) {
        <div class="alert-error">{{ store.errorMessage() }}</div>
      }

      @if (store.pendingRevokeId()) {
        <id-revoke-confirm-dialog
          (confirmed)="onRevoke()"
          (cancelled)="store.cancelRevoke()"
        />
      }
    </section>
  `,
  styles: [`
    .section-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 4px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0; max-width: 380px; }
    .device-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; }
    .skeleton-list { display: flex; flex-direction: column; gap: 10px; }
    .skeleton-card {
      height: 72px; border-radius: 8px;
      background: linear-gradient(90deg, #F4F5F7 25%, #e8e8e8 50%, #F4F5F7 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
    .empty-state { text-align: center; color: #6B778C; font-size: 14px; padding: 40px 0; }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 6px; padding: 10px 14px;
      font-size: 13px; margin-top: 12px;
    }
  `],
})
export class DeviceListComponent implements OnInit {
  readonly store = inject(TrustedDevicesStore);

  ngOnInit(): void {
    this.store.loadDevices();
  }

  onRevoke(): void {
    const id = this.store.pendingRevokeId();
    if (id) {
      this.store.revokeDevice({ deviceId: id });
    }
  }
}
