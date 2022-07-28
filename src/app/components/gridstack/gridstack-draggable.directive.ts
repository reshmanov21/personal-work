import { Directive, HostBinding } from '@angular/core';

@Directive({
  selector: '[appGridstackDraggable]',
})
export class GridstackDraggableDirective {
  @HostBinding('class.grid-stack-item-draggable-heading')
  @HostBinding('class.cursor-move')
  draggableClass = true;
}
