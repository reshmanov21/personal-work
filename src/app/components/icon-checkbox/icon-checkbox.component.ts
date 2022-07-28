import { Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import { Loading } from 'src/app/models/loading';
import { faCheck, faCircle, faSpinner } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-icon-checkbox',
  template: `
    <button
      blurOnClick
      class="block w-full p-2 pr-4 text-sm text-left"
      [ngClass]="{
        'text-blue-500': checked,
        'hover:bg-blue-500 hover:text-white focus:bg-blue-500 focus:text-white cursor-pointer':
          !disabled && !loading,
        'text-gray-500 cursor-not-allowed': disabled || loading
      }"
      [disabled]="disabled"
      (click)="toggle(!checked)"
      [attr.data-qa]="qaId"
    >
      <fa-icon *ngIf="loading" [icon]="faSpinner" [spin]="true" [fixedWidth]="true"></fa-icon>
      <fa-icon *ngIf="!loading && checked" [icon]="faCheck" [fixedWidth]="true"></fa-icon>
      <fa-icon
        *ngIf="!loading && !checked"
        [icon]="faCircle"
        [fixedWidth]="true"
        [transform]="'shrink-12'"
      ></fa-icon>
      <span class="ml-2"><ng-content></ng-content></span>
    </button>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => IconCheckboxComponent),
      multi: true,
    },
  ],
})
export class IconCheckboxComponent implements ControlValueAccessor {
  faCheck = faCheck;
  faCircle = faCircle;
  faSpinner = faSpinner;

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

  onChange = (_: any) => {};

  writeValue(checked: boolean): void {
    this.checked = checked;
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
  }
}
