import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import {
  faCircle as faCircleSolid,
  faChevronUp,
  faChevronDown
} from '@fortawesome/free-solid-svg-icons';

import { faCircle } from '@fortawesome/free-regular-svg-icons';

@Component({
  selector: 'app-accordion-item',
  templateUrl: './accordion-item.component.html',
  styles: []
})
export class AccordionItemComponent implements OnInit {
  faCircleSolid = faCircleSolid;
  faCircle = faCircle;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;

  @Input()
  public selected = false;

  @Input()
  public heading: string;

  public clicked = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}
}
