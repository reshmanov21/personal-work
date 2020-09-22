import { Component, ElementRef, HostBinding, Input, OnInit, Renderer2 } from '@angular/core';

@Component({
  selector: 'app-gridstack-item',
  template: `
    <div
      class="grid-stack-item-content grid bg-white shadow rounded-sm"
      style="grid-template-rows: auto 1fr"
    >
      <ng-content></ng-content>
    </div>
  `,
  styles: [],
})
export class GridstackItemComponent implements OnInit {
  @HostBinding('class.grid-stack-item')
  hostClass = true;

  @Input()
  @HostBinding('attr.data-gs-id')
  public id: number;

  @Input()
  @HostBinding('attr.data-gs-x')
  public x: number | string;

  @Input()
  @HostBinding('attr.data-gs-y')
  public y: number | string;

  @Input()
  @HostBinding('attr.data-gs-width')
  public width: number;

  @Input()
  @HostBinding('attr.data-gs-height')
  public height: number | string;

  @Input()
  @HostBinding('attr.data-gs-max-width')
  public maxWidth: number | string;

  @Input()
  @HostBinding('attr.data-gs-max-height')
  public maxHeight: number | string;

  @Input()
  @HostBinding('attr.data-gs-min-width')
  public minWidth: number | string;

  @Input()
  @HostBinding('attr.data-gs-min-height')
  public minHeight: number | string;

  @HostBinding('attr.data-gs-no-resize')
  @Input()
  public noResize: boolean | string;

  @Input()
  @HostBinding('attr.data-gs-no-move')
  public noMove: boolean | string;

  @Input()
  @HostBinding('attr.data-gs-auto-position')
  public autoPosition: string;

  @Input()
  @HostBinding('attr.data-gs-locked')
  public locked: boolean | string;

  @Input()
  public heading: string;

  constructor(public element: ElementRef) {}

  ngOnInit(): void {
    if (!this.id) {
      throw new Error('id property must be set');
    }
  }
}
