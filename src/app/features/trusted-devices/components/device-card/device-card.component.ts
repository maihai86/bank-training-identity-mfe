import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { TrustedDevice } from '../../services/devices.api.service';

@Component({
  selector: 'id-device-card',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <div class="device-card" [class.current]="device().isCurrent">
      <div class="device-icon">{{ deviceIcon() }}</div>
      <div class="device-info">
        <div class="device-name">
          {{ device().name }}
          @if (device().isCurrent) {
            <span class="current-badge">Thiết bị này</span>
          }
        </div>
        <div class="device-meta">
          {{ device().browserInfo }} · {{ device().location ?? device().ipAddress }}
        </div>
        <div class="device-last-used">Lần cuối: {{ formatDate(device().lastUsedAt) }}</div>
      </div>
      @if (!device().isCurrent) {
        <button mat-stroked-button color="warn" class="revoke-btn" (click)="revokeRequested.emit(device().id)">
          Thu hồi
        </button>
      }
    </div>
  `,
  styles: [`
    .device-card {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 16px;
      border: 1px solid #DFE1E6;
      border-radius: 8px;
      background: #fff;
    }
    .device-card.current { border-color: #0052CC; background: #F0F4FF; }
    .device-icon { font-size: 28px; flex-shrink: 0; }
    .device-info { flex: 1; min-width: 0; }
    .device-name { font-size: 14px; font-weight: 600; color: #172B4D; display: flex; align-items: center; gap: 8px; }
    .current-badge {
      font-size: 11px; font-weight: 600;
      color: #0052CC; background: #DEEBFF;
      padding: 2px 8px; border-radius: 20px;
    }
    .device-meta { font-size: 12px; color: #6B778C; margin-top: 2px; }
    .device-last-used { font-size: 11px; color: #97A0AF; margin-top: 2px; }
    .revoke-btn { flex-shrink: 0; height: 36px; font-size: 13px; }
  `],
})
export class DeviceCardComponent {
  device = input.required<TrustedDevice>();
  revokeRequested = output<string>();

  deviceIcon(): string {
    const name = this.device().name.toLowerCase();
    if (name.includes('mobile') || name.includes('android') || name.includes('iphone')) return '📱';
    if (name.includes('tablet') || name.includes('ipad')) return '📲';
    return '💻';
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }
}
