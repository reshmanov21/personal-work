import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';

interface AlertDetails {
  error: string;
  warn: string;
}

@Component({
  selector: 'app-promisable-alert',
  template: `
    <div
      *ngIf="error || warn"
      class="border-l-4 shadow-md text-sm"
      role="alert"
      [ngClass]="{
        'p-4': !small,
        'p-2': small,
        'bg-red-100 border-red-500 text-red-900': error,
        'bg-yellow-100 border-yellow-500 text-yellow-900': warn
      }"
    >
      {{ error || warn }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromisableAlertComponent {
  private _subscription: Subscription;

  public error: any;
  public warn: any;

  @Input()
  public small = false;

  @Input()
  public set observable(v: Observable<Loading | unknown>) {
    if (!v) {
      return;
    }

    this._subscription?.unsubscribe();
    this._subscription = v
      .pipe(
        tap(() => {
          this.error = undefined;
          this.warn = undefined;
        }),
        catchError(() => {
          this.error = true;
          return of(undefined);
        })
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(
        (x) => {
          if (!x) {
            return;
          }

          if ('error' in x) {
            this.error = x.error;
            return;
          }

          if ('warn' in x) {
            this.warn = x.warn;
            return;
          }

          const errorKey = Object.keys(x).find((key) => key.match(/Error/));

          if (errorKey) {
            this.error = x[errorKey];
            return;
          }

          const warnKey = Object.keys(x).find((key) => key.match(/Warn|Warning/));

          if (warnKey) {
            this.warn = x[warnKey];
            return;
          }
        },
        (error) => (this.error = error)
      );
  }

  constructor(private cd: ChangeDetectorRef) {}
}
