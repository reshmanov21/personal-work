import { Component, OnInit, Input } from '@angular/core';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-summary-box',
  template: `
    <div [class]="'flex flex-row items-center py-2 px-4 shadow-xl ' + colour">
      <div *ngIf="icon" class="flex-shrink hidden md:block lg:text-xl pr-4">
        <fa-icon [fixedWidth]="true" [icon]="icon" [inverse]="true"></fa-icon>
      </div>
      <div class="flex-grow text-right text-white">
        <p [class]="'whitespace-no-wrap text-xs lg:text-sm ' + textColour">
          {{ heading }}
        </p>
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
