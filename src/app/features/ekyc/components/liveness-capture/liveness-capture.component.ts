import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EkycStore } from '../../store/ekyc.store';
import { LivenessSdkService } from '../../services/liveness-sdk.service';

type LivenessState = 'ready' | 'running' | 'success' | 'error' | 'unsupported';

@Component({
  selector: 'id-liveness-capture',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="liveness-container">
      <h2 class="section-title">Xác minh khuôn mặt</h2>
      <p class="section-subtitle">Nhìn thẳng vào camera theo hướng dẫn.</p>

      @switch (state()) {
        @case ('unsupported') {
          <div class="alert-error">
            Camera không khả dụng trên thiết bị này.
            Vui lòng thử trên điện thoại hoặc máy tính có camera.
          </div>
        }
        @case ('error') {
          <div class="alert-error">{{ errorMessage() }}</div>
          <button mat-stroked-button (click)="retry()">Thử lại</button>
        }
        @case ('running') {
          <div class="camera-frame">
            <div class="face-oval"></div>
            <p class="camera-hint">Nhìn thẳng vào camera...</p>
          </div>
          <mat-spinner diameter="32" />
        }
        @default {
          <div class="camera-frame ready">
            <div class="face-oval"></div>
          </div>
          <button mat-flat-button color="primary" class="full-width" (click)="start()">
            Bắt đầu xác minh
          </button>
        }
      }
    </div>
  `,
  styles: [`
    .liveness-container { text-align: center; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .camera-frame {
      width: 240px;
      height: 300px;
      border: 3px solid #0052CC;
      border-radius: 120px / 150px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      background: #F0F4FF;
    }
    .face-oval {
      width: 180px;
      height: 230px;
      border: 2px dashed #0052CC;
      border-radius: 90px / 115px;
      opacity: 0.5;
    }
    .camera-hint {
      position: absolute;
      bottom: -32px;
      width: 100%;
      font-size: 13px;
      color: #0052CC;
    }
    .alert-error {
      background: #FFEBE6; color: #BF2600;
      border-radius: 8px; padding: 12px 16px;
      font-size: 13px; margin-bottom: 16px;
    }
  `],
})
export class LivenessCaptureComponent implements OnInit {
  readonly store = inject(EkycStore);
  private readonly livenessSDK = inject(LivenessSdkService);

  state = signal<LivenessState>('ready');
  errorMessage = signal('');

  ngOnInit(): void {
    if (!this.livenessSDK.isSupported()) {
      this.state.set('unsupported');
      return;
    }
    this.store.startLiveness();
  }

  async start(): Promise<void> {
    this.state.set('running');
    try {
      const resultToken = await this.livenessSDK.startSession(
        this.store.livenessSessionToken()!
      );
      this.state.set('success');
      this.store.completeLiveness({ resultToken });
    } catch {
      this.state.set('error');
      this.errorMessage.set('Xác minh thất bại. Vui lòng thử lại.');
    }
  }

  retry(): void {
    this.state.set('ready');
    this.errorMessage.set('');
    this.store.startLiveness();
  }
}
