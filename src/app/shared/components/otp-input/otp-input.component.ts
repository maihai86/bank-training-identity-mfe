import { Component, input, output, signal, effect, ElementRef, viewChildren } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'id-otp-input',
  standalone: true,
  imports: [NgClass, FormsModule],
  template: `
    <div class="otp-group" [ngClass]="{ 'has-error': hasError() }">
      @for (digit of digits(); track $index) {
        <input
          #digitInput
          class="otp-digit"
          type="text"
          inputmode="numeric"
          pattern="[0-9]*"
          maxlength="1"
          [value]="digit"
          [disabled]="disabled()"
          [ngClass]="{ 'filled': digit !== '', 'error': hasError() }"
          (input)="onInput($event, $index)"
          (keydown)="onKeyDown($event, $index)"
          (paste)="onPaste($event)"
          [attr.aria-label]="'Chữ số OTP thứ ' + ($index + 1)"
        />
      }
    </div>
  `,
  styles: [`
    .otp-group {
      display: flex;
      gap: 8px;
      justify-content: center;
      margin: 16px 0;
    }
    .otp-digit {
      width: 44px;
      height: 52px;
      border: 2px solid #DFE1E6;
      border-radius: 8px;
      text-align: center;
      font-size: 20px;
      font-weight: 600;
      color: #172B4D;
      outline: none;
      transition: border-color 150ms ease;
    }
    .otp-digit:focus {
      border-color: #0052CC;
      box-shadow: 0 0 0 3px rgba(0, 82, 204, 0.12);
    }
    .otp-digit.filled {
      border-color: #0052CC;
      background: #F0F4FF;
    }
    .otp-digit.error {
      border-color: #DE350B;
      background: #FFEBE6;
    }
    .otp-digit:disabled {
      background: #F4F5F7;
      cursor: not-allowed;
    }
  `],
})
export class OtpInputComponent {
  length   = input<number>(6);
  hasError = input<boolean>(false);
  disabled = input<boolean>(false);

  otpComplete = output<string>();
  otpChange   = output<string>();

  digitInputs = viewChildren<ElementRef<HTMLInputElement>>('digitInput');

  digits = signal<string[]>([]);

  constructor() {
    effect(() => {
      this.digits.set(new Array(this.length()).fill(''));
    });
  }

  onInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(-1);

    this.digits.update((d) => {
      const updated = [...d];
      updated[index] = value;
      return updated;
    });

    if (value && index < this.length() - 1) {
      this.focusDigit(index + 1);
    }

    this.emitValue();
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace' && !this.digits()[index] && index > 0) {
      this.focusDigit(index - 1);
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      this.focusDigit(index - 1);
    }
    if (event.key === 'ArrowRight' && index < this.length() - 1) {
      this.focusDigit(index + 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') ?? '';
    const digits = pasted.replace(/\D/g, '').slice(0, this.length()).split('');

    this.digits.update((d) => {
      const updated = [...d];
      digits.forEach((digit, i) => { updated[i] = digit; });
      return updated;
    });

    const focusIndex = Math.min(digits.length, this.length() - 1);
    this.focusDigit(focusIndex);
    this.emitValue();
  }

  clear(): void {
    this.digits.set(new Array(this.length()).fill(''));
    this.focusDigit(0);
  }

  private focusDigit(index: number): void {
    this.digitInputs()[index]?.nativeElement.focus();
  }

  private emitValue(): void {
    const value = this.digits().join('');
    this.otpChange.emit(value);
    if (value.length === this.length()) {
      this.otpComplete.emit(value);
    }
  }
}
