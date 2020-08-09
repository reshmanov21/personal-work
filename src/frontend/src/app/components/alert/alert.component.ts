import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-alert',
  template: `
    <div
      class="border-l-4 shadow-md"
      role="alert"
      [ngClass]="{
        'p-4': !small,
        'p-2': small,
        'bg-red-100 border-red-500 text-red-900': type === 'error',
        'bg-yellow-100 border-yellow-500 text-yellow-900': type === 'warn',
        'bg-teal-100 border-teal-300 text-teal-900': type === 'info'
      }"
    >
      <p class="font-bold">{{ heading }}</p>
      <p class="text-sm" *ngIf="!pre">{{ message }}</p>
      <pre class="text-sm" *ngIf="pre">{{ message }}</pre>
    </div>
  `,
  styles: [],
})
export class AlertComponent {
  @Input()
  public type = 'error';

  @Input()
  public heading: string;

  @Input()
  public message: string;

  @Input()
  public pre = false;

  @Input()
  public small = false;
}
