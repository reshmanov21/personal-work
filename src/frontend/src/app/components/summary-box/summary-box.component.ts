import { Component, OnInit, Input } from '@angular/core';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-summary-box',
  template: `
    <div [class]="'py-2 px-4 shadow-md border-2 rounded-md ' + colour + ' ' + borderColour">
      <div class="flex justify-between items-center">
        <div [class]="textColour">
          <p class="mb-1 whitespace-no-wrap text-xs lg:text-sm">
            {{ heading }}
          </p>
            <p class="lg:text-2xl">
              {{ value }}
            </p>
        </div>
        <div *ngIf="icon" class="flex-shrink pr-2">
          <fa-icon [icon]="icon"[class]="'fa-lg ' + textColour"></fa-icon>
        </div>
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
  public borderColour: string;

  @Input()
  public heading: string;

  @Input()
  public value: number | string;
}
