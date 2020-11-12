import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-form-input',
  templateUrl: './form-input.component.html',
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class FormInputComponent {
  @Input()
  public name: string;

  @Input()
  public description: string;

  @Input()
  public type = 'text';

  @Input()
  public placeholder: string;

  @Input()
  public control: FormControl;

  // tslint:disable-next-line: no-output-native
  @Output()
  public blur = new EventEmitter();
}
