import { Component, AfterViewInit, ViewChild, OnDestroy, Input } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { map } from 'rxjs/operators';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component';
import { FilterComponent } from '../filter/filter.component';

@Component({
  selector: 'app-motives-filter',
  template: `
    <app-filter [name]="name" [selectedValues]="selectedValues">
      <div class="flex h-full space-x-4">
        <div>
          <p style="height: 2rem">Motives A</p>
          <app-filter-list
            style="height: calc(100% - 2rem)"
            [filters]="filtersService.motivesA"
          ></app-filter-list>
        </div>
        <div>
          <p style="height: 2rem">Motives B</p>
          <app-filter-list
            style="height: calc(100% - 2rem)"
            [filters]="filtersService.motivesB"
          ></app-filter-list>
        </div>
      </div>
    </app-filter>
  `,
  styles: [],
})
export class MotivesFilterComponent implements BaseFilterComponentSpec, AfterViewInit {
  @ViewChild(FilterComponent)
  private filter: FilterComponent;

  @Input()
  public name: string;

  public readonly selectedValues = this.filtersService.filterChanges$.pipe(
    map(() => {
      return this.filtersService.motivesA
        .filter((x) => x.selected)
        .map((x) => '<span class="pr-1 text-indigo-500" title="Motives A">A</span>' + x.name)
        .concat(
          this.filtersService.motivesB
            .filter((x) => x.selected)
            .map((x) => '<span class="pr-1 text-indigo-500" title="Motives B">B</span>' + x.name)
        );
    })
  );

  constructor(public filtersService: FiltersService) {}

  ngAfterViewInit(): void {
    // if the values aren't set then open the popup
    // because it won't open automatically as we aren't
    // setting the filters array on app-filter
    if (
      !this.filtersService.motivesA.some((x) => x.selected) &&
      !this.filtersService.motivesB.some((x) => x.selected)
    ) {
      this.filter.openPopup();
    }
  }

  public clearFilters(): void {
    if (
      this.filtersService.motivesA.some((x) => x.selected) ||
      this.filtersService.motivesB.some((x) => x.selected)
    ) {
      this.filtersService.motivesA.forEach((x) => (x.selected = false));
      this.filtersService.motivesB.forEach((x) => (x.selected = false));
      this.filtersService.updateFilters();
    }
  }
}
