import {
  AfterViewInit,
  Component,
  ContentChildren,
  ElementRef,
  EventEmitter,
  HostBinding,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
} from '@angular/core';
import { GridStack, GridStackNode, GridStackOptions } from 'gridstack';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GridstackItemComponent } from '../gridstack-item/gridstack-item.component';

@Component({
  selector: 'app-gridstack',
  template: `<ng-content></ng-content>`,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      }
  `],
})
export class GridstackComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private grid: GridStack;

  private previousItems: GridstackItemComponent[] = [];

  @HostBinding('class.grid-stack')
  hostClass = true;

  @ContentChildren(GridstackItemComponent)
  public gridstackItems: QueryList<GridstackItemComponent>;

  @Input() public options: GridStackOptions;
  @Input() public animate: boolean | string;

  @Input()
  @HostBinding('attr.data-gs-width')
  public width: number | string;

  @Input()
  @HostBinding('attr.data-gs-height')
  public height: number | string;

  @Output()
  public gridChanged = new EventEmitter<GridStackNode[]>();

  // public generatedId = (_sequence++).toString();

  // private _gridstack: any;

  // private _ngUnsubscribe = new Subject();

  constructor(
    private element: ElementRef<HTMLElement>,
    private zone: NgZone // private _renderer: Renderer2, // private _gridstackService: GridstackService
  ) {}

  ngOnInit(): void {
    this.grid = GridStack.init(
      { column: 24, handleClass: 'grid-stack-item-draggable-heading' },
      this.element.nativeElement
    );
    this.grid.on('change', (_, nodes) => {
      this.gridChanged.emit(nodes as GridStackNode[]);
    });
  }

  // // public ngOnInit(): void {
  // //   if (this.options && this.options.acceptWidgets != null) {
  // //     console.error('acceptWidgets option not supported yet!');
  // //   }

  // //   this._zone.runOutsideAngular(() => {
  // //     this._renderer.addClass(this._el.nativeElement, 'grid-stack');

  // //     if (this._isValueTrue(this.animate)) {
  // //       this._renderer.setAttribute(this._el.nativeElement, 'data-gs-animate', 'true');
  // //     }

  // //     this._setAttributeIfNotUndefined('data-gs-width', this.width);
  // //     this._setAttributeIfNotUndefined('data-gs-height', this.height);

  // //     const width = this.width || (this.options || {}).width;

  // //     if (!_.isNull(width) && !_.isUndefined(width)) {
  // //       this._renderer.addClass(this._el.nativeElement, `grid-stack-${width}`);
  // //     }

  // //     const el = ($(this._el.nativeElement) as any).gridstack(this.options);
  // //     $(el).data('generated-id', this.generatedId);
  // //     this._gridstack = $(el).data('gridstack');

  // //     this._gridstackService.addGrid(this);

  // //     // Hook events
  // //     $(this._el.nativeElement).on('added', (evt: any, items: Item[]) => {
  // //       const itemsOfCurrentGrid = this._gridstackService.getGridItems(this.generatedId);
  // //       const existingItemIds: string[] = (this._gridstack as any).grid.nodes.map((i) =>
  // //         $(i.el)
  // //           .attr('class')
  // //           .split(/\s+/)
  // //           .find((s) => s.startsWith('lb-generated-id-'))
  // //           .replace('lb-generated-id-', '')
  // //       );

  // //       const itemsToAdd = existingItemIds.filter(
  // //         (i) => !itemsOfCurrentGrid.some((ei) => ei.generatedId === i)
  // //       );
  // //       itemsToAdd.forEach((i) => this._gridstackService.attachGridItem(this.generatedId, i));

  // //       this.added.emit(items);
  // //     });
  // //   });
  // // }

  // public ngOnChanges(changes: SimpleChanges): void {
  //   const heightChanges = changes.height;
  //   const optionsChanges = changes.options;

  //   if (
  //     heightChanges &&
  //     !heightChanges.isFirstChange() &&
  //     heightChanges.currentValue !== heightChanges.previousValue
  //   ) {
  //     this._updateGridstackHeight(+heightChanges.currentValue);
  //   }

  //   if (optionsChanges && !optionsChanges.isFirstChange()) {
  //     const prev: GridstackOptions = optionsChanges.previousValue;
  //     const curr: GridstackOptions = optionsChanges.currentValue;

  //     if (curr.cellHeight !== prev.cellHeight) {
  //       this._updateGridstackHeight(curr.cellHeight);
  //     }
  //   }
  // }

  ngAfterViewInit(): void {
    this.gridstackItems.changes.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.handleItemChanges(this.gridstackItems.toArray());
    });

    this.handleItemChanges(this.gridstackItems.toArray());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.grid.destroy();
    // this._gridstack.destroy();
    // this._gridstackService.removeGrid(this);
  }

  // private _updateGridstackHeight(height: number | string) {
  //   this._zone.runOutsideAngular(() => {
  //     this._gridstack.cellHeight(height as any);
  //   });
  // }

  private handleItemChanges(items: GridstackItemComponent[]): void {
    const itemsToAdd = items.filter((i) => !this.previousItems.some((w) => w.id === i.id));
    const itemsToRemove = this.previousItems.filter((w) => !items.some((i) => i.id === w.id));

    this.grid.batchUpdate();
    itemsToAdd.forEach((i) => this.addItem(i));
    itemsToRemove.forEach((i) => this.removeItem(i));
    this.grid.commit();

    this.previousItems = items;
  }

  private addItem(item: GridstackItemComponent): void {
    this.zone.runOutsideAngular(() => {
      if (
        this.grid.willItFit(item.element.nativeElement)
          // +item.x,
          // +item.y,
          // +item.width,
          // +item.height,
          // item.autoPosition === 'true'
      ) {
        this.grid.makeWidget(item.element.nativeElement);
      } else {
        console.error('Not enough free space to place the widget');
      }
    });
  }

  private removeItem(item: GridstackItemComponent): void {
    this.zone.runOutsideAngular(() => {
      this.grid.removeWidget(item.element.nativeElement);
    });
  }

  // private _setAttributeIfNotUndefined(attrName: string, val: number | string): void {
  //   if (!_.isNull(val) && !_.isUndefined(val)) {
  //     this._renderer.setAttribute(this._el.nativeElement, attrName, val.toString());
  //   }
  // }

  // private _isValueTrue(val: boolean | string) {
  //   return val === true || val === 'true';
  // }
}
