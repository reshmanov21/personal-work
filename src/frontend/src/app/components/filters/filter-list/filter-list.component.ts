import { Component, Input, OnDestroy } from '@angular/core';
import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';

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
    <ul class="mt-2 p-0 list-none overflow-y-auto">
      <li *ngFor="let filter of filters">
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
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
    `,
  ],
})
export class FilterListComponent implements OnDestroy {
  @Input()
  public filters: SearchFilter[];

  public get selectedCount(): number {
    return this.filters?.filter((x) => x.selected).length;
  }

  constructor(private filtersService: FiltersService) {}

  ngOnDestroy(): void {
    if (
      this.filtersService.motivesA.some((x) => x.selected) ||
      this.filtersService.motivesB.some((x) => x.selected)
    ) {
      this.filtersService.motivesA.forEach((x) => (x.selected = false));
      this.filtersService.motivesB.forEach((x) => (x.selected = false));
      this.filtersService.refreshFilters();
    }
  }

  public updateFilters(filter: SearchFilter): void {
    filter.selected = !filter.selected;
    this.filtersService.refreshFilters();
  }
}
