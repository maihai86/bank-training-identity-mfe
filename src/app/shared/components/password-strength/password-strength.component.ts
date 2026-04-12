import { Component, input, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { calculatePasswordStrength } from '../../validators/password-policy.validator';

@Component({
  selector: 'id-password-strength',
  standalone: true,
  imports: [NgStyle],
  template: `
    @if (password()) {
      <div class="password-strength" [attr.aria-label]="'Độ mạnh mật khẩu: ' + strength().label">
        <div class="strength-bar">
          @for (segment of segments(); track $index) {
            <div
              class="strength-segment"
              [ngStyle]="{ 'background': segment ? strength().color : '#DFE1E6' }"
            ></div>
          }
        </div>
        @if (strength().label) {
          <span class="strength-label" [ngStyle]="{ 'color': strength().color }">
            {{ strength().label }}
          </span>
        }
      </div>
    }
  `,
  styles: [`
    .password-strength {
      margin-top: 8px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .strength-bar {
      display: flex;
      gap: 4px;
      flex: 1;
    }
    .strength-segment {
      height: 4px;
      border-radius: 2px;
      flex: 1;
      transition: background 300ms ease;
    }
    .strength-label {
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      transition: color 300ms ease;
    }
  `],
})
export class PasswordStrengthComponent {
  password = input<string>('');

  strength = computed(() => calculatePasswordStrength(this.password()));

  segments = computed(() => {
    const score = this.strength().score;
    return [score >= 1, score >= 2, score >= 3, score >= 4];
  });
}
