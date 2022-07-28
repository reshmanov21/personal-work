import { Component, Output, EventEmitter, Input } from '@angular/core';
import {
  faCircle as faCircleSolid,
  faChevronUp,
  faChevronDown,
} from '@fortawesome/free-solid-svg-icons';

import { faCircle } from '@fortawesome/free-regular-svg-icons';

@Component({
  selector: 'app-accordion-item',
  templateUrl: './accordion-item.component.html',
  styles: [],
})
export class AccordionItemComponent {
  faCircleSolid = faCircleSolid;
  faCircle = faCircle;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;

  @Input()
  public heading: string;

  @Input()
  public selected: boolean;

  @Output()
  public selectedChange = new EventEmitter<boolean>();

  public toggleSelected(): void {
    this.setSelected(!this.selected);
  }

  public setSelected(selected: boolean): void {
    this.selected = selected;
    this.selectedChange.emit(this.selected);
  }
}
