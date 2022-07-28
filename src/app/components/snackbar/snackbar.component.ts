import { Component, Inject, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

export interface SnackbarData {
  message: string;
  details: any;
  action?: string;
  duration?: number;
}

@Component({
  selector: 'app-snackbar',
  template: `
    <div (mouseenter)="pauseTimeout()" (mouseleave)="resumeTimeout()">
      <div class="mb-4 flex justify-end">
        <button class="mat-simple-snackbar-action" (click)="snackBarRef.dismissWithAction()">
          {{ data.action }}
        </button>
      </div>

      <p class="break-words">{{ data.message }}</p>
      <p class="mt-2 text-gray-600 break-all" *ngIf="details">
        {{ details }}
      </p>

      <div #duration class="absolute left-0 bottom-0 h-1 bg-purple-700"></div>
    </div>
  `,
})
export class SnackbarComponent implements AfterViewInit, OnDestroy {
  private durationTimer: number;
  private timeLeft: number;

  @ViewChild('duration')
  private durationElement: ElementRef<HTMLDivElement>;

  public get details(): string {
    if (typeof this.data.details === 'object') {
      return JSON.stringify(this.data.details);
    }

    return this.data.details;
  }

  constructor(
    public snackBarRef: MatSnackBarRef<SnackbarComponent>,
    @Inject(MAT_SNACK_BAR_DATA) public data: SnackbarData
  ) {}

  ngAfterViewInit(): void {
    if (this.data.duration) {
      this.timeLeft = this.data.duration;

      this.resumeTimeout();
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.durationTimer);
  }

  public pauseTimeout(): void {
    clearInterval(this.durationTimer);
  }

  public resumeTimeout(): void {
    let lastTime = new Date().getTime();

    this.durationTimer = setInterval(() => {
      this.timeLeft -= new Date().getTime() - lastTime;

      this.durationElement.nativeElement.setAttribute(
        'style',
        `width: ${Math.min(100, (this.timeLeft / this.data.duration) * 100)}%`
      );

      if (this.timeLeft <= 0) {
        this.snackBarRef.dismiss();
        clearInterval(this.durationTimer);
      }

      lastTime = new Date().getTime();
    }, 10);
  }
}
