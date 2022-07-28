import { Component, Inject, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ValueListItem } from 'src/app/models/value-list-item';
import { Subject } from 'rxjs';
import { debounceTime, map, takeUntil } from 'rxjs/operators';

import { FormControl } from '@angular/forms';
import { faCheck, faCircle, faSearch, faSlidersH } from '@fortawesome/free-solid-svg-icons';
import { FilterComponentSpec, ValueListFilter } from 'src/app/models/filters';
import { FilterComponent } from '../filter/filter.component';
import { FilterSystem } from 'src/app/models/filters-system';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-value-list-filter',
  templateUrl: './value-list-filter.component.html',
})
export class ValueListFilterComponent<Names extends string>
  implements FilterComponentSpec<Names, ValueListFilter<Names>>, OnInit, OnDestroy {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;
  faSearch = faSearch;

  private readonly destroy$ = new Subject<void>();

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: ValueListFilter<Names>;

  public selectedValues: string[];

  public searchForm = new FormControl();

  public height = 400;
  public selectedCount: number;

  @ViewChild(CdkVirtualScrollViewport)
  public scrollViewport: CdkVirtualScrollViewport;

  constructor(@Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem) {}

  ngOnInit(): void {
    this.filterSystem.filtersUpdated$
      .pipe(
        map(() => this.filter.list.filter((x) => x.selected).map((x) => x.name)),
        takeUntil(this.destroy$)
      )
      .subscribe((display) => (this.selectedValues = display));

    this.height = Math.min(600, this.filter.list.length * 24);

    this.filterSystem.filtersUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => (this.selectedCount = this.filter.list.filter((x) => x.selected).length));

    this.searchForm.valueChanges
      .pipe(debounceTime(this.filter.list.length > 200 ? 800 : 0), takeUntil(this.destroy$))
      .subscribe((value) => {
        this.filter.performFilterSearch(value);
        this.height = Math.min(
          600,
          (this.filter.filteredList !== undefined
            ? this.filter.filteredList.length
            : this.filter.list.length) * 24
        );
      });
  }

  opened(): void {
    setTimeout(() => {
      this.scrollViewport.checkViewportSize();
    });
  }

  ngOnDestroy(): void {
    this.filter.performFilterSearch(undefined);
    this.destroy$.next();
    this.destroy$.complete();
  }

  public updateFilter(filter: ValueListItem, checked: boolean): void {
    filter.selected = checked;
    this.filterSystem.markChanged();
  }
}
