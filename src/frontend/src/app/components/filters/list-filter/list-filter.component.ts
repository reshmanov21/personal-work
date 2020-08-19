import { Component, ViewChild, Input, AfterViewInit } from '@angular/core';
import { NgForm } from '@angular/forms';

import { FilterComponent } from '../filter/filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { map } from 'rxjs/operators';
import { ListFilterComponentSpec } from 'src/app/models/filter-component-spec';

@Component({
  selector: 'app-list-filter',
  template: `
    <app-filter [name]="name" [selectedValues]="displayValues">
      <form #f="ngForm" (ngSubmit)="add(f)">
        <div class="flex items-stretch justify-between">
          <input
            name="number"
            ngModel
            required
            autofocus="true"
            class="form-input outline-none"
            [placeholder]="name"
            [ngClass]="{
              'border-red-500 text-red-500': f.dirty && !f.valid
            }"
          />
          <button class="ml-4 btn">Add</button>
        </div>
      </form>
      <ul class="mt-4 p-0 list-none overflow-y-auto">
        <li *ngIf="filters.length === 0" class="text-gray-400">Add a {{ name }} to filter on</li>
        <li *ngFor="let item of filters; let index = index">
          <label class="flex items-center">
            <input
              type="checkbox"
              class="form-checkbox text-blue-500"
              checked
              (change)="remove(index)"
            />
            <span class="ml-2">{{ item }}</span>
          </label>
        </li>
      </ul>
    </app-filter>
  `,
  styles: [],
})
export class ListFilterComponent implements ListFilterComponentSpec, AfterViewInit {
  @ViewChild(FilterComponent)
  private filter: FilterComponent;

  public readonly displayValues = this.filtersService.filterChanges$.pipe(map(() => this.filters));

  @Input()
  public name: string;

  @Input()
  public filters: string[];

  constructor(private filtersService: FiltersService) {}

  ngAfterViewInit(): void {
    if (this.filters.length === 0) {
      this.filter.openPopup();
    }
  }

  clearFilters(): void {
    if (this.filters.length > 0) {
      this.filters.splice(0);
    }

    this.filtersService.updateFilters();
  }

  openPopup(): void {
    this.filter?.openPopup();
  }

  public add(f: NgForm): void {
    if (f.valid) {
      this.filters.push(f.value.number);
      f.control.reset();
      this.filtersService.updateFilters();
    }
  }

  public remove(index: number): void {
    this.filters.splice(index, 1);
    this.filtersService.updateFilters();
  }
}
