import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { SessionsStore } from '../../store/sessions.store';
import { ActiveSession } from '../../services/sessions.api.service';

@Component({
  selector: 'id-session-list',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <section>
      <div class="section-header">
        <div>
          <h2 class="section-title">Phiên đăng nhập</h2>
          <p class="section-subtitle">
            Xem và quản lý tất cả các phiên đăng nhập đang hoạt động của bạn.
          </p>
        </div>
        @if (store.sessions().length > 1) {
          <button mat-stroked-button color="warn" (click)="store.revokeAll()">
            Kết thúc tất cả
          </button>
        }
      </div>

      @if (store.isLoading() && store.sessions().length === 0) {
        <div class="skeleton-list" aria-busy="true">
          @for (i of [1, 2]; track i) {
            <div class="skeleton-card"></div>
          }
        </div>
      } @else if (store.sessions().length === 0) {
        <div class="empty-state">Không có phiên đăng nhập nào.</div>
      } @else {
        <ul class="session-list" role="list">
          @for (session of store.sessions(); track session.id) {
            <li class="session-item" [class.current]="session.isCurrent">
              <div class="session-icon">{{ sessionIcon(session) }}</div>
              <div class="session-info">
                <div class="session-device">
                  {{ session.deviceName }}
                  @if (session.isCurrent) {
                    <span class="current-badge">Phiên này</span>
                  }
                </div>
                <div class="session-meta">
                  {{ session.browserInfo }} · {{ session.location ?? session.ipAddress }}
                </div>
                <div class="session-activity">
                  Hoạt động lần cuối: {{ formatDate(session.lastActivityAt) }}
                </div>
              </div>
              @if (!session.isCurrent) {
                <button mat-stroked-button color="warn" (click)="store.confirmRevoke(session.id)">
                  Kết thúc
                </button>
              }
            </li>
          }
        </ul>
      }

      @if (store.errorMessage()) {
        <div class="alert-error">{{ store.errorMessage() }}</div>
      }

      @if (store.pendingRevokeId()) {
        <div class="dialog-backdrop" (click)="store.cancelRevoke()">
          <div class="dialog" (click)="$event.stopPropagation()">
            <h3>Kết thúc phiên này?</h3>
            <p>Thiết bị liên quan sẽ bị đăng xuất ngay lập tức.</p>
            <div class="dialog-actions">
              <button mat-stroked-button (click)="store.cancelRevoke()">Hủy</button>
              <button mat-flat-button color="warn" (click)="onRevoke()">Kết thúc</button>
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    .section-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 4px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0; }
    .session-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; }
    .session-item {
      display: flex; align-items: center; gap: 14px;
      padding: 14px 16px;
      border: 1px solid #DFE1E6; border-radius: 8px; background: #fff;
    }
    .session-item.current { border-color: #0052CC; background: #F0F4FF; }
    .session-icon { font-size: 28px; flex-shrink: 0; }
    .session-info { flex: 1; min-width: 0; }
    .session-device { font-size: 14px; font-weight: 600; color: #172B4D; display: flex; align-items: center; gap: 8px; }
    .current-badge {
      font-size: 11px; font-weight: 600;
      color: #0052CC; background: #DEEBFF;
      padding: 2px 8px; border-radius: 20px;
    }
    .session-meta { font-size: 12px; color: #6B778C; margin-top: 2px; }
    .session-activity { font-size: 11px; color: #97A0AF; margin-top: 2px; }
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
    .dialog-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,0.4);
      display: flex; align-items: center; justify-content: center; z-index: 1000;
    }
    .dialog {
      background: #fff; border-radius: 12px; padding: 24px;
      max-width: 360px; width: 90%;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
    .dialog h3 { font-size: 16px; font-weight: 700; color: #172B4D; margin: 0 0 10px; }
    .dialog p { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .dialog-actions { display: flex; gap: 10px; justify-content: flex-end; }
  `],
})
export class SessionListComponent implements OnInit {
  readonly store = inject(SessionsStore);

  ngOnInit(): void {
    this.store.loadSessions();
  }

  sessionIcon(session: ActiveSession): string {
    const name = session.deviceName.toLowerCase();
    if (name.includes('mobile') || name.includes('android') || name.includes('iphone')) return '📱';
    return '💻';
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  onRevoke(): void {
    const id = this.store.pendingRevokeId();
    if (id) {
      this.store.revokeSession({ sessionId: id });
    }
  }
}
