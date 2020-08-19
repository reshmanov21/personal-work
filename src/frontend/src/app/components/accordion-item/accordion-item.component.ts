import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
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

  private _selected = false;

  @Input()
  public name: string;

  @Input()
  public heading: string;

  get selected(): boolean {
    return this._selected;
  }

  @Input()
  set selected(v: boolean) {
    this.setSelected(v);
  }

  @Output()
  public selectedChange = new EventEmitter<boolean>();

  public toggleSelected(): void {
    this.setSelected(!this._selected);
  }

  public setSelected(
    selected: boolean,
    options: { emitEvent: boolean } = { emitEvent: true }
  ): void {
    this._selected = selected;

    if (!options || options.emitEvent) {
      this.selectedChange.emit(this._selected);
    }
  }
}
