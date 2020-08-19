import { Component, AfterViewInit, ViewChild, OnDestroy, Input } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { map } from 'rxjs/operators';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component-spec';
import { FilterComponent } from '../filter/filter.component';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';
import { SearchFilter } from 'src/app/models/search-filter';

@Component({
  selector: 'app-motives-filter',
  template: `
    <app-filter [name]="name" [selectedValues]="selectedValues">
      <div class="flex h-full space-x-4">
        <div>
          <p style="height: 2rem">{{ dictionary.aliasOf.call_motive_a }}</p>
          <app-filter-list style="height: calc(100% - 2rem)" [filters]="motivesA"></app-filter-list>
        </div>
        <div>
          <p style="height: 2rem">{{ dictionary.aliasOf.call_motive_b }}</p>
          <app-filter-list style="height: calc(100% - 2rem)" [filters]="motivesB"></app-filter-list>
        </div>
      </div>
    </app-filter>
  `,
  styles: [],
})
export class MotivesFilterComponent implements BaseFilterComponentSpec, AfterViewInit {
  FilterNames = FilterNames;

  @ViewChild(FilterComponent)
  private filter: FilterComponent;

  public motivesA: SearchFilter[] = [];
  public motivesB: SearchFilter[] = [];

  @Input()
  public name: string;

  public readonly selectedValues = this.filtersService.filterChanges$.pipe(
    map(() => {
      return this.motivesA
        .filter((x) => x.selected)
        .map(
          (x, i) =>
            (i === 0
              ? `<span class="text-indigo-500" title="${
                  this.dictionary.aliasOf.call_motive_a
                }">${this.dictionary.singularAliasOf.call_motive_a}</span> `
              : '') + x.name
        )
        .concat(
          this.motivesB
            .filter((x) => x.selected)
            .map(
              (x, i) =>
                (i === 0
                  ? `<span class="text-indigo-500" title="${
                      this.dictionary.aliasOf.call_motive_b
                    }">${this.dictionary.singularAliasOf.call_motive_b}</span> `
                  : '') + x.name
            )
        );
    })
  );

  constructor(private filtersService: FiltersService, public dictionary: DataDictionaryService) {
    this.motivesA = Object.values(filtersService.filters[FilterNames.call_motive_a]);
    this.motivesB = Object.values(filtersService.filters[FilterNames.call_motive_b]);
  }

  ngAfterViewInit(): void {
    // if the values aren't set then open the popup
    // because it won't open automatically as we aren't
    // setting the filters array on app-filter
    if (!this.motivesA.some((x) => x.selected) && !this.motivesB.some((x) => x.selected)) {
      this.filter.openPopup();
    }
  }

  clearFilters(): void {
    if (this.motivesA.some((x) => x.selected) || this.motivesB.some((x) => x.selected)) {
      this.motivesA.forEach((x) => (x.selected = false));
      this.motivesB.forEach((x) => (x.selected = false));
      this.filtersService.updateFilters();
    }
  }

  openPopup(): void {
    this.filter?.openPopup();
  }
}
