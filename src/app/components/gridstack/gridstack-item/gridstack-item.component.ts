import { Component, ElementRef, HostBinding, Input, OnInit, Renderer2 } from '@angular/core';

@Component({
  selector: 'app-gridstack-item',
  template: `
    <div class="grid-stack-item-content">
      <ng-content></ng-content>
    </div>
  `,
  styles: [],
})
export class GridstackItemComponent implements OnInit {
  @HostBinding('class.grid-stack-item')
  hostClass = true;

  @Input()
  @HostBinding('attr.gs-id')
  public id: number;

  @Input()
  @HostBinding('attr.gs-x')
  public x: number | string;

  @Input()
  @HostBinding('attr.gs-y')
  public y: number | string;

  @Input()
  @HostBinding('attr.gs-w')
  public width: number;

  @Input()
  @HostBinding('attr.gs-h')
  public height: number | string;

  @Input()
  @HostBinding('attr.gs-max-w')
  public maxWidth: number | string;

  @Input()
  @HostBinding('attr.gs-max-h')
  public maxHeight: number | string;

  @Input()
  @HostBinding('attr.gs-min-w')
  public minWidth: number | string;

  @Input()
  @HostBinding('attr.gs-min-h')
  public minHeight: number | string;

  @HostBinding('attr.gs-no-resize')
  @Input()
  public noResize: boolean | string;

  @Input()
  @HostBinding('attr.gs-no-move')
  public noMove: boolean | string;

  @Input()
  @HostBinding('attr.gs-auto-position')
  public autoPosition: string;

  @Input()
  @HostBinding('attr.gs-locked')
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
