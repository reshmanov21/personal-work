import { Component, Input, OnDestroy, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { Subject } from 'rxjs';
import { takeUntil, tap } from 'rxjs/operators';

import Fuse from 'fuse.js';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-filter-list',
  template: `
    <div class="flex items-center justify-between sticky bg-white">
      <div class="flex items-center text-sm uppercase text-gray-600">
        <span class="pr-1 font-bold text-indigo-500">{{ filters.length }}</span>
        {{ filters.length === 0 || filters.length > 1 ? 'results' : 'result' }},
        <span class="px-1 font-bold text-indigo-500">
          {{ selectedCount }}
        </span>
        selected
      </div>
      <ng-content></ng-content>
    </div>

    <div class="mt-2" *ngIf="filters.length > maximumShowableResults">
      <input
        class="w-full form-input p-1"
        placeholder="Refine filters"
        [formControl]="searchForm"
      />
    </div>

    <ul class="mt-2 p-0 list-none overflow-y-auto">
      <li *ngFor="let filter of displayedFilters">
        <label class="flex items-center">
          <input
            type="checkbox"
            class="form-checkbox text-blue-500"
            [ngModel]="filter.selected"
            (ngModelChange)="updateFilters(filter)"
          />
          <span class="ml-2">{{ filter.name }}</span>
        </label>
      </li>
    </ul>

    <div
      *ngIf="filters.length > maximumShowableResults"
      class="mt-2 text-2xs text-gray-500 uppercase"
    >
      ...
      <span class="text-indigo-500">
        {{ filters.length - displayedFilters.length }}
      </span>
      more results. refine query to show more
    </div>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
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
  private readonly destroy$ = new Subject<void>();
  private _fuse: Fuse<SearchFilter, Fuse.IFuseOptions<SearchFilter>>;

  public maximumShowableResults = 150;

  @Input()
  public filters: SearchFilter[];

  public displayedFilters: SearchFilter[];
  public selectedCount: number;

  public searchForm = new FormControl();
  public filtering = false;

  constructor(private filtersService: FiltersService) {}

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

  public updateFilters(filter: SearchFilter): void {
    filter.selected = !filter.selected;
    this.filtersService.updateFilters();
  }

  private updateSelectedCount(): void {
    this.selectedCount = this.filters.filter((x) => x.selected).length;
  }
}
