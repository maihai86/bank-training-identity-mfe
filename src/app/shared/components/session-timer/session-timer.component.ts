import { Component, input, output, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'id-session-timer',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="session-timer" [ngClass]="timerClass()" [attr.aria-label]="'Thời gian còn lại: ' + display()">
      <span class="timer-icon" aria-hidden="true">⏱</span>
      <span class="timer-value">{{ display() }}</span>
    </div>
  `,
  styles: [`
    .session-timer {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      background: #F4F5F7;
      color: #42526E;
      transition: all 250ms ease;
    }
    .session-timer.warning {
      background: #FFF0B3;
      color: #7A4E00;
    }
    .session-timer.danger {
      background: #FFEBE6;
      color: #BF2600;
      animation: pulse 1s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
  `],
})
export class SessionTimerComponent implements OnInit, OnDestroy {
  /** Total seconds for the timer */
  totalSeconds = input.required<number>();

  expired = output<void>();

  remaining = signal(0);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  display = computed(() => {
    const s = this.remaining();
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  });

  timerClass = computed(() => {
    const s = this.remaining();
    if (s <= 30) return 'danger';
    if (s <= 60) return 'warning';
    return '';
  });

  ngOnInit(): void {
    this.remaining.set(this.totalSeconds());
    this.intervalId = setInterval(() => {
      this.remaining.update((s) => {
        if (s <= 1) {
          this.stop();
          this.expired.emit();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  ngOnDestroy(): void {
    this.stop();
  }

  reset(): void {
    this.remaining.set(this.totalSeconds());
  }

  private stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
