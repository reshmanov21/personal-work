import {
  Component,
  Input,
  OnDestroy,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Observable, Subscription, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { Loading } from 'src/app/models/loading';

@Component({
  selector: 'app-promisable-button',
  template: `
    <button
      [class]="
        buttonClassOverride
          ? buttonClassOverride
          : 'btn w-full h-full whitespace-nowrap ' + buttonClass
      "
      [class.error]="error"
      [class.warn]="warn"
      (click)="run()"
      [disabled]="disabled || loading"
      [attr.data-qa]="qaId"
    >
      <ng-content></ng-content>
      <fa-icon *ngIf="loading" class="ml-4" [icon]="faSpinner" [spin]="true"></fa-icon>
    </button>
  `,
  styleUrls: ['./promisable-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromisableButtonComponent implements OnDestroy {
  faSpinner = faSpinner;

  private _subscription: Subscription;

  public loading = false;
  public error = false;
  public warn = false;

  @Input()
  public qaId: string;

  @Input()
  public set observable(v: Observable<Loading | unknown>) {
    if (!v) {
      return;
    }

    this._subscription?.unsubscribe();
    this._subscription = v
      .pipe(
        tap(() => {
          this.error = false;
          this.warn = false;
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
            this.loading = false;

            this.cd.markForCheck();
            return;
          }

          if ('loading' in x) {
            this.loading = x.loading;
          }

          if ('error' in x) {
            this.error = true;
          }

          if ('warn' in x) {
            this.warn = true;
          }

          // if 'loading' isn't in x (i.e. it's a subscription not of Loading|Loadable<> type then just set to false)
          if (!('loading' in x)) {
            this.loading = false;
          }

          this.cd.markForCheck();
        },
        () => {
          this.error = true;
          this.cd.markForCheck();
        },
        () => {
          this.loading = false;
          this.cd.markForCheck();
        }
      );
  }

  @Input()
  public disabled = false;

  @Input()
  public buttonClass = '';

  @Input()
  public buttonClassOverride: string;

  @Output()
  public clicked = new EventEmitter();

  constructor(private cd: ChangeDetectorRef) {}

  ngOnDestroy(): void {
    this._subscription?.unsubscribe();
  }

  public run(): void {
    this.loading = true;
    this.clicked.emit();
    this.cd.markForCheck();
  }
}
