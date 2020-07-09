import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-toggle',
  template: `
    <div
      class="toggle relative flex items-center justify-center h-6 w-12"
      [class.slim]="slim"
      [class.checked]="checked"
    >
      <input [id]="id" class="toggle-checkbox hidden" type="checkbox" [(ngModel)]="checked" />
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
})
export class ToggleComponent {
  private _checked: boolean;

  public get checked(): boolean {
    return this._checked;
  }

  @Input()
  public set checked(v: boolean) {
    this._checked = v;
    this.checkedChange.emit(v);
  }

  @Output()
  public checkedChange = new EventEmitter<boolean>();

  @Input()
  public slim = true;

  @Input()
  public uncheckedBgColour = 'bg-gray-300';

  @Input()
  public checkedBgColour = 'bg-gray-300';

  public id: string;

  constructor() {
    this.id = this.guidGenerator();
  }

  private guidGenerator(): string {
    const S4 = () => {
      // tslint:disable-next-line: no-bitwise
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    };

    return S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4();
  }
}
