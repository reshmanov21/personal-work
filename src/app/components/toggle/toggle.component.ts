import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { guid } from 'src/app/models/guid';

@Component({
  selector: 'app-toggle',
  template: `
    <div
      class="toggle relative flex items-center justify-center h-5 w-12"
      [class.slim]="slim"
      [class.checked]="checked"
    >
      <input
        [id]="id"
        class="toggle-checkbox hidden"
        type="checkbox"
        [ngModel]="checked"
        (ngModelChange)="toggle($event)"
        [disabled]="disabled"
      />
      <label
        [for]="id"
        [class]="
          'toggle-label relative flex items-center rounded-full transition-color duration-150 ease-out ' +
          (checked ? checkedBgColour : uncheckedBgColour) +
          ' ' +
          (slim ? 'w-10 h-4' : 'h-full w-full')
        "
      ></label>
    </div>
  `,
  styleUrls: ['./toggle.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ToggleComponent),
      multi: true,
    },
  ],
})
export class ToggleComponent implements ControlValueAccessor {
  public readonly id = guid();
  public checked = false;
  public disabled = false;

  @Input()
  public slim = true;

  @Input()
  public uncheckedBgColour = 'bg-gray-300';

  @Input()
  public checkedBgColour = 'bg-gray-300';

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
