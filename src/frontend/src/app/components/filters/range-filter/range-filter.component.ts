import { Component, Input, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { FilterComponent } from '../filter/filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { map, takeUntil, debounceTime } from 'rxjs/operators';
import { RangeFilterComponentSpec } from 'src/app/models/filter-component-spec';
import { FilterRange } from 'src/app/models/filter-range';
import { FormGroup, FormControl } from '@angular/forms';
import { Subject, merge } from 'rxjs';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';

@Component({
  selector: 'app-range-filter',
  template: `
    <app-filter [specifiable]="false" [name]="name" [selectedValues]="rangeDisplay">
      <div class="flex items-center justify-between mb-2">
        <div *ngIf="measurement" class="text-sm">
          {{ dictionary.aliasOf[name] }}
          <ng-container *ngIf="measurement">
            in <span class="text-indigo-500">{{ measurement }}</span>
          </ng-container>
        </div>
        <div></div>
        <button class="text-blue-500" (click)="reset()">Reset</button>
      </div>
      <form class="flex flex-wrap" [formGroup]="rangeForm" (ngSubmit)="formSubmit()">
        <div class="w-full md:w-1/2 mb-4 md:mb-0 md:pr-3 input-with-label">
          <label for="fromRangeInput">From</label>
          <input formControlName="from" id="fromRangeInput" type="number" placeholder="From" />
        </div>
        <div class="w-full md:w-1/2 input-with-label">
          <label for="toRangeInput">To</label>
          <input formControlName="to" id="toRangeInput" type="number" placeholder="To" />
        </div>
        <button class="hidden" type="submit"></button>
      </form>
    </app-filter>
  `,
})
export class RangeFilterComponent implements RangeFilterComponentSpec, AfterViewInit, OnDestroy {
  private _range: FilterRange;
  private _rangeUpdate = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  @ViewChild(FilterComponent)
  private filter: FilterComponent;

  @Input()
  public name: string;

  @Input()
  public set range(v: FilterRange) {
    this._range = v;
    this._rangeUpdate.next();
  }

  @Input()
  public measurement: string;

  @Input()
  public symbol: string;

  @Input()
  public measurementTransform: (num: number) => string;

  public rangeForm = new FormGroup({
    from: new FormControl(''),
    to: new FormControl(''),
  });

  public readonly rangeDisplay = merge(
    this._rangeUpdate,
    this.rangeForm.valueChanges,
    this.filtersService.filterChanges$
  ).pipe(
    map(() => {
      let from: string;
      let to: string;

      if (this._range?.from !== undefined) {
        from = this.measurementTransform
          ? this.measurementTransform(this._range.from)
          : this._range.from?.toString();

        from += this.symbol ?? '';
      } else {
        from = 'any';
      }

      if (this._range?.to !== undefined) {
        to = this.measurementTransform
          ? this.measurementTransform(this._range.to)
          : this._range.to?.toString();

        to += this.symbol ?? '';
      } else {
        to = 'any';
      }

      return [
        `<span class="text-xs text-indigo-500 rounded-sm">from</span> ${from}`,
        `<span class="text-xs text-indigo-500 rounded-sm">to</span> ${to}`,
      ];
    }),
    takeUntil(this.destroy$)
  );

  constructor(public dictionary: DataDictionaryService, private filtersService: FiltersService) {
    merge(this._rangeUpdate, this.filtersService.filterChanges$)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.rangeForm.setValue(
          {
            from: this._range?.from === undefined ? '' : this._range?.from,
            to: this._range?.to === undefined ? '' : this._range?.to,
          },
          { emitEvent: false }
        );
      });

    this.rangeForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this._range.from = value.from === '' ? undefined : value.from;
      this._range.to = value.to === '' ? undefined : value.to;
    });
  }

  ngAfterViewInit(): void {
    // if the values aren't set then open the popup
    // because it won't open automatically as we aren't
    // setting the filters array on app-filter
    if (this._range.from === undefined && this._range.to === undefined) {
      this.filter.openPopup();
    }
  }

  ngOnDestroy(): void {
    this._rangeUpdate.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  clearFilters(): void {
    this._range.from = undefined;
    this._range.to = undefined;
  }

  openPopup(): void {
    this.filter?.openPopup();
  }

  public formSubmit(): void {
    this.filtersService.updateFilters();
  }

  public reset(): void {
    this.clearFilters();
    this.rangeForm.reset(
      {
        from: null,
        to: null,
      },
      { emitEvent: false }
    );

    this.filtersService.updateFilters();
  }
}
