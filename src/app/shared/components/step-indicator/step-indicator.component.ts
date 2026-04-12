import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

export interface Step {
  label: string;
  completed?: boolean;
}

@Component({
  selector: 'id-step-indicator',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="step-indicator" role="progressbar" [attr.aria-valuenow]="activeStep()" [attr.aria-valuemax]="steps().length">
      @for (step of steps(); track $index) {
        <div class="step-item" [ngClass]="getStepClass($index)">
          <div class="step-dot">
            @if (isCompleted($index)) {
              <span aria-hidden="true">✓</span>
            } @else {
              {{ $index + 1 }}
            }
          </div>
          <div class="step-label">{{ step.label }}</div>
        </div>
        @if ($index < steps().length - 1) {
          <div class="step-connector" [ngClass]="{ 'completed': isCompleted($index) }"></div>
        }
      }
    </div>
  `,
  styles: [`
    .step-indicator {
      display: flex;
      align-items: center;
      margin-bottom: 24px;
    }
    .step-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .step-dot {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
      background: #DFE1E6;
      color: #6B778C;
      transition: all 250ms ease;
    }
    .step-item.active .step-dot {
      background: #0052CC;
      color: #fff;
    }
    .step-item.completed .step-dot {
      background: #00875A;
      color: #fff;
    }
    .step-label {
      font-size: 11px;
      color: #6B778C;
      white-space: nowrap;
    }
    .step-item.active .step-label,
    .step-item.completed .step-label {
      color: #172B4D;
      font-weight: 500;
    }
    .step-connector {
      flex: 1;
      height: 2px;
      background: #DFE1E6;
      margin: 0 8px;
      margin-bottom: 20px;
      transition: background 250ms ease;
    }
    .step-connector.completed {
      background: #00875A;
    }
  `],
})
export class StepIndicatorComponent {
  steps = input.required<Step[]>();
  activeStep = input.required<number>();  // 1-based

  isCompleted(index: number): boolean {
    return index < this.activeStep() - 1;
  }

  getStepClass(index: number): string {
    const step = index + 1;
    if (this.isCompleted(index)) return 'completed';
    if (step === this.activeStep()) return 'active';
    return '';
  }
}
