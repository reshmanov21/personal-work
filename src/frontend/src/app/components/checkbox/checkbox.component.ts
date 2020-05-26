import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-checkbox',
  template: `
    <label
      class="flex items-center"
      [class.cursor-pointer]="!loading"
      [class.text-gray-400]="loading"
    >
      <input
        type="checkbox"
        class="form-checkbox mr-2 text-blue-500"
        [class.loading]="loading"
        [disabled]="loading"
        [ngModel]="checked"
        (ngModelChange)="checkedChange.emit($event)"
      />
      <ng-content></ng-content>
    </label>
  `,
  styleUrls: ['./checkbox.component.scss'],
})
export class CheckboxComponent {
  @Input()
  public loading = false;

  @Input()
  public checked = false;

  @Output()
  public checkedChange = new EventEmitter<boolean>();
}
