import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatAutocomplete } from '@angular/material/autocomplete';

@Component({
  selector: 'app-form-input',
  templateUrl: './form-input.component.html',
  styles: [`
    :host {
      display: block;
    }
  `],
})
export class FormInputComponent {
  private cache: string;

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

  @Input()
  public matAutocomplete: MatAutocomplete;

  // tslint:disable-next-line: no-output-native
  @Output()
  public blur = new EventEmitter();

  public focused(): void {
    this.cache = this.control.value;
  }

  public undo(): void {
    this.control.setValue(this.cache, { emitEvent: false });
  }
}
