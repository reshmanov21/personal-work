import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input } from '@angular/core';
import { Observable, of, Subscription } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';
import { databaseError, databaseWarning } from 'src/app/models/utils';

@Component({
  selector: 'app-promisable-alert',
  template: `
    <div
      *ngIf="error || warn || (loading && !errorsAndWarningsOnly)"
      class="border-l-4 shadow-md text-sm"
      role="alert"
      [ngClass]="{
        'p-4': !small,
        'p-2': small,
        'bg-red-100 border-red-500 text-red-900': error,
        'bg-yellow-100 border-yellow-500 text-yellow-900':
          warn || (loading && !errorsAndWarningsOnly)
      }"
    >
      {{ error || warn || (loading && 'Loading') }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromisableAlertComponent {
  private _subscription: Subscription;

  public error: any;
  public warn: any;
  public loading: boolean;

  @Input()
  public small = false;

  @Input()
  public errorsAndWarningsOnly = false;

  @Input()
  public set observable(v: Observable<Loading | unknown>) {
    if (!v) {
      return;
    }

    this._subscription?.unsubscribe();
    this._subscription = v
      .pipe(
        tap(() => {
          this.loading = undefined;
          this.error = undefined;
          this.warn = undefined;
        }),
        catchError(() => {
          this.loading = undefined;
          this.error = true;
          return of(undefined);
        })
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(
        (x) => {
          if (!x) {
            this.cd.markForCheck();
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

          const error = databaseError(x);

          if (error) {
            this.error = error;
            return;
          }

          const warning = databaseWarning(x);

          if (warning) {
            this.warn = warning;
            return;
          }

          this.loading = x.loading;
          this.cd.markForCheck();
        },
        (error) => {
          this.loading = undefined;
          this.error = error;
          this.cd.markForCheck();
        }
      );
  }

  constructor(private cd: ChangeDetectorRef) {}
}
