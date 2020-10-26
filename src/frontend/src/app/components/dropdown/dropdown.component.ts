import {
  Component,
  Input,
  ViewChild,
  ViewContainerRef,
  TemplateRef,
  OnDestroy,
  Output,
  EventEmitter,
  HostListener,
  ChangeDetectorRef,
} from '@angular/core';

import { filter, take, skip } from 'rxjs/operators';
import { Subscription, fromEvent, merge } from 'rxjs';
import { Overlay, OverlayRef, ScrollDispatcher } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';

@Component({
  selector: 'app-dropdown',
  template: `
    <ng-template #menu>
      <ng-content></ng-content>
    </ng-template>
  `,
  styles: [],
})
export class DropdownComponent implements OnDestroy {
  private ref: OverlayRef;
  private _sub: Subscription;

  ///                 above-left   above-right
  ///  []       []    []                    []
  ///  left  right
  @Input()
  public placement: 'left' | 'right' | 'above-left' | 'above-right' = 'right';

  @Input()
  public connectedTo: HTMLElement;

  @Input()
  public closeOnScroll = true;

  @Input()
  public backdrop = false;

  @Input()
  public closeDropdownOnClick = false;

  @Input()
  public clickIgnoreContainers: HTMLElement[];

  @Output()
  public openedStream = new EventEmitter();

  @Output()
  public closedStream = new EventEmitter();

  @ViewChild('menu')
  public menu: TemplateRef<any>;

  public isOpen = false;

  @HostListener('window:keydown', ['$event'])
  keyEvent(event: KeyboardEvent): void {
    if (this.isOpen && (event.key === 'Esc' || event.key === 'Escape')) {
      this.close();
    }
  }

  constructor(
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef,
    private scroll: ScrollDispatcher,
    private cd: ChangeDetectorRef
  ) {}

  public open(didStopPropagation = false): void {
    if (!this.ref) {
      // if the object is closed via scrolling then this sub will still be active
      // we need to unsub otherwise it will close!
      this._sub?.unsubscribe();

      if (!this.connectedTo) {
        throw new Error(`Dropdown doesn't have anything to connect to!`);
      }

      this.ref = this.overlay.create({
        hasBackdrop: this.backdrop,
        positionStrategy: this.overlay
          .position()
          .flexibleConnectedTo(this.connectedTo)
          .withPositions([
            {
              originX:
                this.placement === 'left' || this.placement === 'above-left' ? 'start' : 'end',
              originY: this.placement === 'left' || this.placement === 'right' ? 'bottom' : 'top',
              overlayX:
                this.placement === 'left' || this.placement === 'above-left' ? 'start' : 'end',
              overlayY: this.placement === 'left' || this.placement === 'right' ? 'top' : 'bottom',
            },
          ])
          .withFlexibleDimensions(true),
      });

      this.ref.attach(new TemplatePortal(this.menu, this.viewContainerRef));

      this.openedStream.emit();
      this.isOpen = true;
      this.cd.markForCheck();

      this._sub = merge(fromEvent(document, 'click'), this.scroll.scrolled())
        .pipe(
          // the first click is always on the button
          // so the click target is always going to be outside the ref :)
          skip(didStopPropagation ? 0 : 1),
          filter((event) => {
            if (event instanceof MouseEvent) {
              // always close on click (anywhere) if set
              if (this.closeDropdownOnClick) {
                return true;
              }

              const rect = this.ref.overlayElement.getBoundingClientRect();

              // or click event inside the bounding box of the target
              if (
                event.clientX >= rect.left &&
                event.clientX <= rect.right &&
                event.clientY >= rect.top &&
                event.clientY <= rect.bottom
              ) {
                return false;
              }

              const clickTarget = event.target as HTMLElement;

              return !(
                // or if clicked inside the container
                (
                  this.ref.overlayElement.contains(clickTarget) ||
                  // or clicks on any of the ignored containers then
                  // don't close the popup
                  this.clickIgnoreContainers?.some((x) => x.contains(clickTarget))
                )
              );
            } else {
              return this.closeOnScroll;
            }
          }),
          take(1)
        )
        // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
        .subscribe(() => this.close());
    }
  }

  public toggle(didStopPropagation = false): void {
    this.isOpen ? this.close() : this.open(didStopPropagation);
  }

  ngOnDestroy(): void {
    this._sub?.unsubscribe();
    this.ref?.dispose();
    this.ref = undefined;
  }

  public close(): void {
    this._sub?.unsubscribe();
    this.ref?.dispose();
    this.ref = undefined;
    this.closedStream.emit();
    this.isOpen = false;
    this.cd.markForCheck();
  }
}
