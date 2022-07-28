import { Component, OnInit, Input } from '@angular/core';
import { Loading } from 'src/app/models/loading';

@Component({
  selector: 'app-alert',
  template: `
    <div
      *ngIf="
        loading === undefined ||
        (loading?.loading && !errorsAndWarningsOnly) ||
        loading?.error ||
        loading?.warn
      "
      class="border-l-4 shadow-md text-sm"
      role="alert"
      [ngClass]="{
        'p-4': !small,
        'p-2': small,
        'bg-red-100 border-red-500 text-red-900': type === 'error' || loading?.error,
        'bg-yellow-100 border-yellow-500 text-yellow-900':
          type === 'warn' || loading?.loading || loading?.warn,
        'bg-teal-100 border-teal-300 text-teal-900': type === 'info'
      }"
    >
      <ng-content></ng-content>
      {{ loading?.error || loading?.warn || (loading?.loading && 'Loading') }}
    </div>
  `,
  styles: [],
})
export class AlertComponent {
  @Input()
  public type = 'error';

  @Input()
  public loading: Loading;

  @Input()
  public errorsAndWarningsOnly = false;

  @Input()
  public small = false;
}
