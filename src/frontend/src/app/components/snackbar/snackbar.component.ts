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
    <div>
      <p class="break-words">{{ data.message }}</p>
      <p class="mt-2 text-gray-600 break-all" *ngIf="details">Error: {{ details }}</p>
    </div>

    <button class="ml-4 mat-simple-snackbar-action" (click)="snackBarRef.dismissWithAction()">
      {{ data.action }}
    </button>

    <div #duration class="absolute left-0 bottom-0 h-1 bg-purple-700"></div>
  `,
  styles: [
    `
      :host {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    `,
  ],
})
export class SnackbarComponent implements AfterViewInit, OnDestroy {
  private durationTimer: number;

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
      const startTime = new Date().getTime();
      this.durationTimer = setInterval(() => {
        this.durationElement.nativeElement.setAttribute(
          'style',
          `width: ${Math.min(
            100,
            ((new Date().getTime() - startTime) / this.data.duration) * 100
          )}%`
        );
      }, 10);
    }
  }

  ngOnDestroy(): void {
    clearInterval(this.durationTimer);
  }
}
