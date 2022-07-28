import {
  Component,
  Input,
  forwardRef,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import { Loading } from 'src/app/models/loading';
import { faCheck, faCircle } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-checkbox',
  template: `
    <label
      class="flex items-center"
      [class.cursor-pointer]="!disabled && !loading"
      [class.text-gray-400]="disabled || loading"
    >
      <input
        type="checkbox"
        class="form-checkbox mr-2 text-blue-500 border-gray-300 rounded"
        [class.loading]="loading"
        [disabled]="disabled || loading"
        [ngModel]="checked"
        (ngModelChange)="toggle($event)"
        [attr.data-qa]="qaId"
      />
      <ng-content></ng-content>
    </label>
  `,
  styleUrls: ['./checkbox.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxComponent implements ControlValueAccessor {
  faCheck = faCheck;
  faCircle = faCircle;

  private _subscription: Subscription;

  public checked = false;
  public disabled = false;

  @Input()
  public loading = false;

  @Input()
  public qaId: string;

  @Input()
  public set loadingObservable(v: Observable<Loading | any>) {
    if (!v) {
      return;
    }

    this._subscription?.unsubscribe();
    this._subscription = v
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(
        (x) => {
          if (!x) {
            this.loading = false;
            return;
          }

          if ('loading' in x) {
            this.loading = x.loading;
          }

          if (!('loading' in x)) {
            this.loading = false;
          }
        },
        () => {},
        () => (this.loading = false)
      );
  }

  constructor(private cd: ChangeDetectorRef) {}

  onChange = (_: any) => {};

  writeValue(checked: boolean): void {
    this.checked = checked;
    this.cd.markForCheck();
  }

  registerOnChange(fn: (_: any) => {}): void {
    this.onChange = fn;
  }

  registerOnTouched(_: any): void {}

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  public toggle(checked: boolean): void {
    this.checked = checked;
    this.onChange(checked);
    this.cd.markForCheck();
  }
}
