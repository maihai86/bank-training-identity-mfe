import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { EkycStore } from '../../store/ekyc.store';

type DocumentType = 'CCCD' | 'PASSPORT';

@Component({
  selector: 'id-document-upload',
  standalone: true,
  imports: [MatButtonModule, MatSelectModule, MatFormFieldModule, FormsModule],
  template: `
    <h2 class="section-title">Tải lên tài liệu</h2>
    <p class="section-subtitle">Chọn loại giấy tờ và tải ảnh lên.</p>

    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Loại giấy tờ</mat-label>
      <mat-select [(ngModel)]="documentType">
        <mat-option value="CCCD">Căn cước công dân</mat-option>
        <mat-option value="PASSPORT">Hộ chiếu</mat-option>
      </mat-select>
    </mat-form-field>

    @if (documentType !== 'PASSPORT') {
      <div class="upload-zone" (click)="frontInput.click()">
        @if (frontFile()) {
          <span class="upload-done">✅ {{ frontFile()!.name }}</span>
        } @else {
          <span>📷 Mặt trước — Nhấp để chọn ảnh</span>
        }
      </div>
      <input #frontInput type="file" accept="image/*" hidden (change)="onFile($event, 'FRONT')" />
    }

    <div class="upload-zone" (click)="backInput.click()">
      @if (backFile()) {
        <span class="upload-done">✅ {{ backFile()!.name }}</span>
      } @else {
        <span>📷 {{ documentType === 'PASSPORT' ? 'Trang thông tin' : 'Mặt sau' }} — Nhấp để chọn ảnh</span>
      }
    </div>
    <input #backInput type="file" accept="image/*" hidden (change)="onFile($event, 'BACK')" />

    <button
      mat-flat-button
      color="primary"
      class="full-width submit-btn"
      [disabled]="!canSubmit() || store.isLoading()"
      (click)="submit()"
    >
      {{ store.isLoading() ? 'Đang xử lý...' : 'Tiếp theo →' }}
    </button>
  `,
  styles: [`
    .section-title { font-size: 18px; font-weight: 700; color: #172B4D; margin: 0 0 6px; }
    .section-subtitle { font-size: 13px; color: #6B778C; margin: 0 0 20px; }
    .upload-zone {
      border: 2px dashed #DFE1E6;
      border-radius: 8px;
      padding: 24px;
      text-align: center;
      color: #6B778C;
      font-size: 14px;
      cursor: pointer;
      margin-bottom: 12px;
      transition: border-color 150ms ease;
    }
    .upload-zone:hover { border-color: #0052CC; }
    .upload-done { color: #00875A; font-weight: 600; }
    .submit-btn { height: 48px; font-size: 15px; font-weight: 600; margin-top: 8px; }
  `],
})
export class DocumentUploadComponent {
  readonly store = inject(EkycStore);
  private readonly router = inject(Router);

  documentType: DocumentType = 'CCCD';
  frontFile = signal<File | null>(null);
  backFile  = signal<File | null>(null);

  canSubmit(): boolean {
    return this.documentType === 'PASSPORT'
      ? !!this.backFile()
      : !!(this.frontFile() && this.backFile());
  }

  onFile(event: Event, side: 'FRONT' | 'BACK'): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (side === 'FRONT') this.frontFile.set(file);
    else this.backFile.set(file);
  }

  submit(): void {
    if (this.documentType !== 'PASSPORT' && this.frontFile()) {
      this.store.submitDocument({
        file: this.frontFile()!,
        documentType: this.documentType,
        side: 'FRONT',
      });
    }
    this.store.submitDocument({
      file: this.backFile()!,
      documentType: this.documentType,
      side: 'BACK',
    });
  }
}
