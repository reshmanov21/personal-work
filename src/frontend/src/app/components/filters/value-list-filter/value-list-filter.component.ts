import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ValueListItem } from 'src/app/models/value-list-item';
import { FiltersService } from 'src/app/services/filters.service';
import { Subject } from 'rxjs';
import { debounceTime, map, takeUntil } from 'rxjs/operators';

import { FormControl } from '@angular/forms';
import { faCheck, faCircle, faSlidersH } from '@fortawesome/free-solid-svg-icons';
import { FilterComponentSpec, ValueListFilter } from 'src/app/models/filters';
import { FilterComponent } from '../filter/filter.component';

@Component({
  selector: 'app-value-list-filter',
  templateUrl: './value-list-filter.component.html',
  styles: [],
})
export class ValueListFilterComponent
  implements FilterComponentSpec<ValueListFilter>, OnInit, OnDestroy {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;

  private readonly destroy$ = new Subject<void>();

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: ValueListFilter;

  @Input()
  public selectedValues = this.filtersService.filterChanges$.pipe(
    map(() => this.filter.list.filter((x) => x.selected).map((x) => x.name))
  );

  public searchForm = new FormControl();

  public height = 400;
  public selectedCount: number;

  constructor(public filtersService: FiltersService) {}

  ngOnInit(): void {
    this.height = Math.min(600, this.filter.list.length * 24);

    this.filtersService.filterChanges$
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

  ngOnDestroy(): void {
    this.filter.performFilterSearch(undefined);
    this.destroy$.next();
    this.destroy$.complete();
  }

  public updateFilter(filter: ValueListItem, checked: boolean): void {
    filter.selected = checked;
    this.filtersService.markChanged();
  }
}
