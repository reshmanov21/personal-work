import {
  Component,
  QueryList,
  AfterViewInit,
  OnDestroy,
  ContentChildren,
  EventEmitter,
  Output,
  Input,
} from '@angular/core';
import { AccordionItemComponent } from '../accordion-item/accordion-item.component';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-accordion',
  templateUrl: './accordion.component.html',
  styles: [],
})
export class AccordionComponent implements AfterViewInit, OnDestroy {
  private destroy$: Subscription[] = [];

  @ContentChildren(AccordionItemComponent)
  public items: QueryList<AccordionItemComponent>;

  @Input()
  public multiple = true;

  @Input()
  public wrapperClass = 'shadow-lg';

  @Output()
  public itemsSelected = new EventEmitter<AccordionItemComponent[]>();

  public get anySelected(): boolean {
    return this.items.some((x) => x.selected);
  }

  ngAfterViewInit(): void {
    this.setupSubscriptions();

    this.destroy$.push(
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      this.items.changes.subscribe(() => {
        this.setupSubscriptions();
      })
    );
  }

  ngOnDestroy(): void {
    this.destroy$.forEach((s) => s.unsubscribe());
    this.destroy$ = [];
  }

  public collapseAll(): void {
    for (const item of this.items) {
      item.selected = false;
    }

    this.itemsSelected.emit([]);
  }

  public expandAll(): void {
    for (const item of this.items) {
      item.selected = true;
    }

    this.itemsSelected.emit(this.items.toArray());
  }

  private setupSubscriptions(): void {
    this.destroy$.forEach((s) => s.unsubscribe());

    this.destroy$ = this.items.map((item) =>
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      item.selectedChange.subscribe(() => {
        if (!this.multiple) {
          this.items
            .filter((x) => x !== item)
            .forEach((otherItem) => otherItem.setSelected(false, { emitEvent: false }));
        }

        this.itemsSelected.emit(this.items.filter((x) => x.selected));
      })
    );
  }
}
