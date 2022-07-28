import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-form-select',
  templateUrl: './form-select.component.html',
  styles: [`
    :host {
      display: block;
    }
  `],
})
export class FormSelectComponent {
  @Input()
  public name: string;

  @Input()
  public description: string;

  @Input()
  public options: unknown[];

  @Input()
  public multiple = false;

  @Input()
  public optional = true;

  @Input()
  public control: FormControl;
}
