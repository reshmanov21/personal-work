import { Component, ViewChild, Input, AfterViewInit } from '@angular/core';
import { NgForm } from '@angular/forms';

import { FilterComponent } from '../filter/filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { map } from 'rxjs/operators';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { FilterComponentSpec, ListFilter } from 'src/app/models/filters';
import { PortalOutlet } from '@angular/cdk/portal';

@Component({
  selector: 'app-list-filter',
  template: `
    <app-filter [filter]="filter" [selectedValues]="displayValues">
      <form #f="ngForm" (ngSubmit)="add(f)">
        <div class="flex items-stretch justify-between">
          <input
            name="number"
            ngModel
            required
            autofocus="true"
            class="form-input outline-none"
            [placeholder]="filter.dictionary.data_field_alias"
            [ngClass]="{
              'border-red-500 text-red-500': f.dirty && !f.valid
            }"
          />
          <button class="ml-4 btn">Add</button>
        </div>
      </form>
      <ul class="mt-4 p-0 list-none overflow-y-auto">
        <li *ngIf="filter.list.length === 0" class="text-gray-400">
          Add a {{ filter.dictionary.data_field_alias }} to filter on
        </li>
        <li *ngFor="let item of filter.list; let index = index">
          <app-checkbox
            [qaId]="'filters.popup.item.' + filter.dictionary.data_field_alias + '.' + item"
            [ngModel]="true"
            (ngModelChange)="remove(index)"
            >{{ item }}</app-checkbox
          >
        </li>
      </ul>
    </app-filter>
  `,
  styles: [],
})
export class ListFilterComponent implements FilterComponentSpec<ListFilter> {
  public readonly displayValues = this.filtersService.filterChanges$.pipe(
    map(() => this.filter.list)
  );

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: ListFilter;

  constructor(public dictionary: DataDictionaryService, private filtersService: FiltersService) {}

  public add(f: NgForm): void {
    if (f.valid) {
      this.filter.list.push(f.value.number);
      this.filtersService.markChanged();

      f.control.reset();
    }
  }

  public remove(index: number): void {
    this.filter.list.splice(index, 1);
    this.filtersService.markChanged();
  }
}
