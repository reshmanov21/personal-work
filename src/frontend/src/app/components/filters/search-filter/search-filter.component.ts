import { Component, Input, OnDestroy, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { Subject } from 'rxjs';
import { takeUntil, tap } from 'rxjs/operators';

import Fuse from 'fuse.js';
import { FormControl } from '@angular/forms';
import { FilterNames } from 'src/app/services/data-dictionary.service';
import { faCheck, faCircle, faSlidersH } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-search-filter',
  templateUrl: './search-filter.component.html',
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        overflow-y: auto;
      }

      @keyframes filtering-overlay {
        to {
          background-color: rgba(0, 0, 0, 0.035);
        }
      }
    `,
  ],
})
export class SearchFilterComponent implements OnInit, OnDestroy, OnChanges {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;

  private readonly destroy$ = new Subject<void>();
  private _fuse: Fuse<SearchFilter, Fuse.IFuseOptions<SearchFilter>>;

  public maximumShowableResults = 150;

  @Input()
  public name: FilterNames;

  @Input()
  public filters: SearchFilter[];

  public displayedFilters: SearchFilter[];
  public selectedCount: number;

  public searchForm = new FormControl();
  public filtering = false;

  constructor(public filtersService: FiltersService) {}

  ngOnInit(): void {
    this.filtersService.filterChanges$
      .pipe(
        tap(() => this.updateSelectedCount()),
        takeUntil(this.destroy$)
      )
      .subscribe();

    this.searchForm.valueChanges
      .pipe(
        tap(() => (this.filtering = true)),
        takeUntil(this.destroy$)
      )
      .subscribe((value) => {
        if (value) {
          this.displayedFilters = this._fuse
            .search(value)
            .slice(0, this.maximumShowableResults)
            .map((x) => x.item);
        } else {
          this.displayedFilters = this.filters.slice(0, this.maximumShowableResults);
        }
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.filters?.currentValue) {
      this.displayedFilters = this.filters.slice(0, this.maximumShowableResults);

      this._fuse = new Fuse(this.filters, {
        tokenize: true,
        threshold: 0.2,
        keys: ['key', 'name'],
      });
    }

    this.updateSelectedCount();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public updateFilters(filter: SearchFilter, checked: boolean): void {
    filter.selected = checked;
    this.filtersService.updateFilters();
  }

  private updateSelectedCount(): void {
    this.selectedCount = this.filters.filter((x) => x.selected).length;
  }
}
