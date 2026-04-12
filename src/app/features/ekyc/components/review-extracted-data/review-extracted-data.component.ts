import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { EkycStore } from '../../store/ekyc.store';

@Component({
  selector: 'id-review-extracted-data',
  standalone: true,
  imports: [MatButtonModule],
  template: `
    <div class="review-container">
      <h2 class="section-title">Xác nhận thông tin</h2>
      <p class="section-subtitle">Kiểm tra và xác nhận thông tin được trích xuất từ giấy tờ.</p>

      <div class="data-card">
        <div class="data-row">
          <span class="data-label">Họ và tên</span>
          <span class="data-value">{{ store.extractedName() ?? '—' }}</span>
        </div>
        <div class="data-row">
          <span class="data-label">Ngày sinh</span>
          <span class="data-value">{{ store.extractedDob() ?? '—' }}</span>
        </div>
        <div class="data-row">
          <span class="data-label">Số CCCD/Hộ chiếu</span>
          <span class="data-value">{{ store.extractedIdNumber() ?? '—' }}</span>
        </div>
      </div>

      @if (store.ocrConfidence() !== null) {
        <div class="confidence-badge" [class.low]="store.ocrConfidence()! < 0.8">
          Độ chính xác OCR: {{ (store.ocrConfidence()! * 100).toFixed(0) }}%
        </div>
      }

      @if (store.isLoading()) {
        <div class="processing-notice">
          <div class="spinner-inline"></div>
          Đang xử lý hồ sơ...
        </div>
      } @else {
        <button
          mat-flat-button
          color="primary"
          class="full-width"
          (click)="confirmAndSubmit()"
        >
          Xác nhận và hoàn tất →
        </button>
      }
    </div>
  `,
  styles: [`
    .review-container { text-align: left; }
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .data-card {
      border: 1px solid #DFE1E6;
      border-radius: 8px;
      overflow: hidden;
      margin-bottom: 16px;
    }
    .data-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid #F4F5F7;
    }
    .data-row:last-child { border-bottom: none; }
    .data-label { font-size: 13px; color: #6B778C; }
    .data-value { font-size: 14px; font-weight: 600; color: #172B4D; }
    .confidence-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      background: #E3FCEF;
      color: #00875A;
      margin-bottom: 20px;
    }
    .confidence-badge.low { background: #FFEBE6; color: #BF2600; }
    .processing-notice {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      color: #6B778C;
      padding: 12px 0;
    }
    .spinner-inline {
      width: 18px; height: 18px;
      border: 2px solid #DFE1E6;
      border-top-color: #0052CC;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class ReviewExtractedDataComponent {
  readonly store = inject(EkycStore);

  confirmAndSubmit(): void {
    const caseId = this.store.kycCaseId();
    if (caseId) {
      this.store.completeLiveness({ resultToken: this.store.livenessSessionToken() ?? '' });
    }
  }
}
