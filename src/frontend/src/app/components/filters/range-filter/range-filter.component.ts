import { Component, Input, ViewChild, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { FilterComponent } from '../filter/filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { map, takeUntil } from 'rxjs/operators';
import { FormGroup, FormControl } from '@angular/forms';
import { Subject, merge } from 'rxjs';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { FilterComponentSpec, RangeFilter } from 'src/app/models/filters';

@Component({
  selector: 'app-range-filter',
  template: `
    <app-filter [filter]="filter" [selectedValues]="rangeDisplay">
      <div class="flex items-center justify-between mb-2">
        <div *ngIf="filter.measurement" class="text-sm">
          {{ filter.dictionary.data_field_alias }}
          <ng-container *ngIf="filter.measurement">
            in <span class="text-indigo-500">{{ filter.measurement }}</span>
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
export class RangeFilterComponent
  implements FilterComponentSpec<RangeFilter>, OnInit, AfterViewInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: RangeFilter;

  public rangeForm = new FormGroup({
    from: new FormControl(''),
    to: new FormControl(''),
  });

  public readonly rangeDisplay = merge(
    this.rangeForm.valueChanges,
    this.filtersService.filterChanges$
  ).pipe(
    map(() => {
      let from: string;
      let to: string;

      if (!!this.filter.min) {
        from = this.filter.measurementTransform
          ? this.filter.measurementTransform(this.filter.min)
          : this.filter.min.toString();

        from += this.filter.symbol ?? '';
      } else {
        from = 'any';
      }

      if (!!this.filter.max) {
        to = this.filter.measurementTransform
          ? this.filter.measurementTransform(this.filter.max)
          : this.filter.max?.toString();

        to += this.filter.symbol ?? '';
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

  constructor(public dictionary: DataDictionaryService, private filtersService: FiltersService) {}

  ngOnInit(): void {
    this.filtersService.filterChanges$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.rangeForm.setValue(
        {
          from: this.filter.min === undefined ? '' : this.filter.min,
          to: this.filter.max === undefined ? '' : this.filter.max,
        },
        { emitEvent: false }
      );
    });

    this.rangeForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this.filter.min = value.from === '' ? undefined : value.from;
      this.filter.max = value.to === '' ? undefined : value.to;
      this.filtersService.markChanged();
    });
  }

  ngAfterViewInit(): void {
    // if the values aren't set then open the popup
    // because it won't open automatically as we aren't
    // setting the filters array on app-filter
    if (this.filter.min === undefined && this.filter.max === undefined) {
      this.filterComponent.openPopup();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public formSubmit(): void {
    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }

  public reset(): void {
    this.filter.reset();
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
