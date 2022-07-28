import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-form-toggle',
  templateUrl: './form-toggle.component.html',
  styles: [],
})
export class FormToggleComponent {
  @Input()
  public name: string;

  @Input()
  public description: string;

  @Input()
  public control: FormControl;
}
