import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  forwardRef,
  HostBinding,
  Input,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { Subscription, Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';

@Component({
  selector: 'app-promisable-field',
  template: `
    <div *ngIf="label" class="block uppercase tracking-wide text-gray-700 text-xs font-bold">
      {{ label }}
    </div>

    <button
      *ngIf="!(editMode || loading || error || warn)"
      class="w-full p-1 text-left rounded-sm border border-transparent"
      [ngClass]="{
        'hover:bg-gray-200': !disabled
      }"
      (click)="setEditMode()"
    >
      {{ model }}
    </button>

    <span
      *ngIf="editMode || loading || error || warn"
      class="grid gap-1"
      style="grid-template-columns: 1fr auto"
    >
      <input
        #inputField
        *ngIf="!isTextArea"
        [type]="inputType"
        [class]="
          'row-start-1 col-start-1 col-span-2 p-1 outline-none border ' +
          (disabled || loading ? '' : inputClass || '')
        "
        [ngClass]="{
          'border-blue-400': !disabled && !loading,
          'bg-gray-200 text-gray-600': disabled || loading,
          error: error,
          warn: warn
        }"
        [ngModel]="model"
        (ngModelChange)="changed($event)"
        (keydown.enter)="submit()"
        (keydown.escape)="revertValue()"
        (blur)="submit()"
        [disabled]="disabled || loading"
      />

      <textarea
        #textareaField
        *ngIf="isTextArea"
        rows="4"
        [class]="
          'row-start-1 col-start-1 col-span-2 p-1 outline-none border ' +
          (disabled || loading ? '' : inputClass || '')
        "
        [ngClass]="{
          'border-blue-400': !disabled && !loading,
          'bg-gray-200 text-gray-600': disabled || loading,
          error: error,
          warn: warn
        }"
        [ngModel]="model"
        (ngModelChange)="changed($event)"
        (keydown.enter)="submit()"
        (keydown.escape)="revertValue()"
        (blur)="submit()"
        [disabled]="disabled || loading"
      ></textarea>

      <small
        *ngIf="message"
        class="block row-start-2 col-span-2"
        [ngClass]="{
          'text-red-500': error,
          'text-yellow-500': warn
        }"
      >
        {{ message }}
      </small>

      <fa-icon
        *ngIf="loading"
        class="px-2 self-center text-gray-600 row-start-1 col-start-2"
        [icon]="faSpinner"
        [spin]="true"
      ></fa-icon>
    </span>
  `,
  styleUrls: ['./promisable-field.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PromisableFieldComponent),
      multi: true,
    },
  ],
})
export class PromisableFieldComponent implements ControlValueAccessor, OnDestroy {
  faSpinner = faSpinner;

  private _subscription: Subscription;

  private modelBeforePush: string;

  public editMode = false;

  public model: string;
  public disabled: boolean;

  public loading = false;
  public error = false;
  public warn = false;
  public message: string;

  @ViewChild('inputField')
  set inputfield(v: ElementRef<HTMLInputElement>) {
    v?.nativeElement.focus();
  }

  @ViewChild('textareaField')
  set textareafield(v: ElementRef<HTMLTextAreaElement>) {
    v?.nativeElement.focus();
  }

  @HostBinding('class.text-sm')
  hostClass = true;

  @Input()
  public label: string;

  @Input()
  public inputClass: string;

  @Input()
  public placeholder: string;

  @Input()
  public name: string;

  @Input()
  public isTextArea = false;

  @Input()
  public inputType = 'text';

  @Input()
  public set observable(v: Observable<Loading | unknown>) {
    if (!v) {
      return;
    }

    this._subscription?.unsubscribe();

    this.loading = false;
    this.warn = false;
    this.error = false;
    this.message = undefined;

    this._subscription = v
      .pipe(
        tap((x) => {
          this.error = false;
          this.warn = false;
          this.message = undefined;
        }),
        catchError((error) => {
          this.error = true;

          if (error.messge) {
            this.message = error.message;
          }

          return of(undefined);
        })
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(
        (x) => {
          if (!x) {
            this.loading = false;
            this.modelBeforePush = this.model;
            return;
          }

          if ('loading' in x) {
            this.loading = x.loading;
          }

          if ('error' in x) {
            this.error = true;
            this.message = x.error;
          }

          if ('warn' in x) {
            this.warn = true;
            this.message = x.warn;
          }

          // if 'loading' isn't in x (i.e. it's a subscription not of Loading|Loadable<> type then just set to false)
          if (!('loading' in x)) {
            this.loading = false;
          }

          this.modelBeforePush = this.model;
          this.cd.detectChanges();
        },
        () => (this.error = true),
        () => (this.loading = false)
      );
  }

  constructor(private cd: ChangeDetectorRef) {}

  ngOnDestroy(): void {
    this._subscription?.unsubscribe();
  }

  private onChange = (_: any) => {};

  writeValue(obj: any): void {
    if (!obj) {
      return;
    }

    this.model = obj;
    this.modelBeforePush = obj;

    this.reset();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(_fn: any): void {}

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  public setEditMode(): void {
    this.editMode = true;
  }

  public changed(value: string): void {
    this.model = value;
  }

  public submit(): void {
    this.editMode = false;

    if (this.model === this.modelBeforePush) {
      return;
    }

    this.loading = true;
    this.onChange(this.model);
  }

  public revertValue(): void {
    this.model = this.modelBeforePush;
    this.reset();
  }

  public reset(): void {
    this.editMode = false;
    this.loading = false;
    this.warn = false;
    this.error = false;
    this.message = undefined;
  }
}
