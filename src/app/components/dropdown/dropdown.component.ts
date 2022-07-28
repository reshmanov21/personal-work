import {
  Component,
  Input,
  ViewChild,
  OnDestroy,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  OnInit,
  TemplateRef,
  ViewContainerRef,
  EmbeddedViewRef,
  HostListener,
} from '@angular/core';

import { takeUntil } from 'rxjs/operators';
import { fromEvent, merge, Subject } from 'rxjs';
import {
  ConnectedPosition,
  Overlay,
  OverlayConfig,
  OverlayRef,
  ScrollStrategy,
  ScrollStrategyOptions,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';

@Component({
  selector: 'app-dropdown',
  template: `<ng-template><ng-content></ng-content></ng-template>`,
  styles: [],
})
export class DropdownComponent implements OnInit, OnDestroy {
  private _ref: OverlayRef;
  private _componentRef: EmbeddedViewRef<unknown>;

  private destroy$ = new Subject<void>();

  @Input()
  public positions: ConnectedPosition[];

  @Input()
  public scrollStrategy: ScrollStrategy;

  @Input()
  public button: HTMLElement;

  @Input()
  public backdrop: boolean | 'transparent' = true;

  @Input()
  public maxHeight: number;

  @Output()
  public closed = new EventEmitter<void>();

  @Output()
  public opened = new EventEmitter<void>();

  @Output()
  public isOpenedChanged = new EventEmitter<boolean>();

  @ViewChild(TemplateRef)
  public template: TemplateRef<unknown>;

  public get isOpen(): boolean {
    return !!this._componentRef;
  }

  @HostListener('window:keydown', ['$event'])
  keyEvent(event: KeyboardEvent): void {
    if ((event.key === 'Esc' || event.key === 'Escape') && this.isOpen) {
      this.close();
    }
  }

  constructor(
    private readonly overlay: Overlay,
    private readonly viewContainerRef: ViewContainerRef,
    private readonly scrollStrategyOptions: ScrollStrategyOptions,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const overlayConfig: OverlayConfig = {
      hasBackdrop: !!this.backdrop,
      backdropClass:
        this.backdrop === 'transparent' ? 'cdk-overlay-transparent-backdrop' : undefined,
      positionStrategy: this.overlay
        .position()
        .flexibleConnectedTo(this.button)
        .withPositions(
          this.positions || [
            { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
            { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' },
            { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top' },
            { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom' },
          ]
        )
        .withGrowAfterOpen(true)
        .withFlexibleDimensions(true),
      scrollStrategy:
        this.scrollStrategy ??
        (this.backdrop && !this.scrollStrategy
          ? this.scrollStrategyOptions.noop()
          : this.scrollStrategyOptions.close()),
      maxHeight: this.maxHeight,
    };

    this._ref = this.overlay.create(overlayConfig);

    fromEvent(this.button, 'click')
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.button.blur();
        this.toggle();
      });

    merge(this._ref.backdropClick(), this._ref.detachments())
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.close());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public open(): void {
    this.changeState(true);
  }

  public close(): void {
    this.changeState(false);
  }

  public toggle(): void {
    this._componentRef ? this.close() : this.open();
  }

  public connectedOverlayDetach(): void {
    console.log('detached');

    if (this._componentRef) {
      this.changeState(false);
    }
  }

  private changeState(open: boolean): void {
    if (open && !this._componentRef) {
      this._componentRef = this._ref.attach(
        new TemplatePortal(this.template, this.viewContainerRef)
      );

      this.opened.emit();
      this.isOpenedChanged.emit(open);
    } else if (!open) {
      this._ref.detach();
      this._componentRef = undefined;

      this.closed.emit();
      this.isOpenedChanged.emit(open);
    }

    this.cd.markForCheck();
  }
}
