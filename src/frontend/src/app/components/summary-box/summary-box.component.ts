import { Component, OnInit, Input } from '@angular/core';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-summary-box',
  template: `
    <div [class]="'py-2 px-4 shadow-xl ' + colour">
      <p [class]="'mb-1 whitespace-no-wrap text-xs lg:text-sm ' + textColour">
        {{ heading }}
      </p>
      <div class="flex justify-between items-center text-white">
        <div *ngIf="icon" class="flex-shrink pr-2">
          <fa-icon [fixedWidth]="true" [icon]="icon" [inverse]="true"></fa-icon>
        </div>
        <p class="lg:text-2xl">
          {{ value }}
        </p>
      </div>
    </div>
  `,
  styles: [],
})
export class SummaryBoxComponent {
  @Input()
  public icon: IconDefinition;

  @Input()
  public colour: string;

  @Input()
  public textColour: string;

  @Input()
  public heading: string;

  @Input()
  public value: number | string;
}
