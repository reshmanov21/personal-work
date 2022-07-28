import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { fromEvent, Subject } from 'rxjs';
import { filter, switchMap, takeUntil, takeWhile, tap } from 'rxjs/operators';

@Component({
  selector: 'app-tab-menu',
  templateUrl: './tab-menu.component.html',
  styleUrls: ['./tab-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabMenuComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @Input()
  public overlayOrigin: CdkOverlayOrigin;

  @Output()
  public closed = new EventEmitter<void>();

  @Output()
  public opened = new EventEmitter<void>();

  @Output()
  public isOpenedChanged = new EventEmitter<boolean>();

  @ViewChild('menu')
  public menu: ElementRef;

  public isOpen = false;

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    const cdkOverlayOriginElement = this.overlayOrigin.elementRef.nativeElement;

    // open overlay if the user hovers over the menu
    fromEvent(cdkOverlayOriginElement, 'mouseenter')
      .pipe(
        filter(() => !this.isOpen),
        // set to open
        tap(() => this.changeState(true)),
        // fire on all movements after opening
        switchMap(() =>
          fromEvent(document, 'mousemove').pipe(
            takeWhile(() => this.isOpen),
            // only fire when mouse outside both origin and menu
            filter((event) => this.isMovedOutside(cdkOverlayOriginElement, this.menu, event))
          )
        ),
        tap(() => this.changeState(false)),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.cd.markForCheck();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public connectedOverlayDetach(): void {
    this.changeState(false);
  }

  private changeState(isOpened: boolean): void {
    this.isOpen = isOpened;
    isOpened ? this.opened.emit() : this.closed.emit();
    this.isOpenedChanged.emit(isOpened);
    this.cd.markForCheck();
  }

  private isMovedOutside(cdkOverlayOriginElement: any, menu: ElementRef, event: Event): boolean {
    return !(
      cdkOverlayOriginElement.contains(event.target) || menu.nativeElement.contains(event.target)
    );
  }
}
