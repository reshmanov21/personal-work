import { Component, ViewChild, Input, Inject } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { FilterComponent } from '../filter/filter.component';
import { FilterComponentSpec, ListFilter } from 'src/app/models/filters';
import { FilterSystem } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

@Component({
  selector: 'app-list-filter',
  template: `
    <app-filter [filter]="filter" [selectedValues]="filter.list">
      <form>
        <div class="flex items-stretch justify-between">
          <input
            required
            autofocus="true"
            autocomplete="off"
            class="form-input outline-none border-gray-300 rounded"
            [placeholder]="filter.dictionary.data_field_alias"
            [formControl]="form"
            [ngClass]="{
              'border-red-500 text-red-500': form.dirty && !form.valid
            }"
            *ngIf="!isAddButtonDisabled"
            (keydown.enter)="add()"
          />
          <input
            required
            autofocus="true"
            autocomplete="off"
            class="form-input outline-none border-gray-300 rounded"
            [placeholder]="filter.dictionary.data_field_alias"
            [formControl]="form"
            [ngClass]="{
              'border-red-500 text-red-500': form.dirty && !form.valid
            }"
            *ngIf="isAddButtonDisabled"
            (keydown.enter)="disableAdd"
            disabled
          />
          <button class="ml-4 btn" (click)="add()" [disabled]="isAddButtonDisabled">Add</button>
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
})
export class ListFilterComponent<Names extends string>
  implements FilterComponentSpec<Names, ListFilter<Names>> {
  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: ListFilter<Names>;

  public form = new FormControl('', [Validators.required]);

  constructor(@Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem<Names>) {}

  public isAddButtonDisabled: boolean = false;
  public add(): void {
    if (this.form.valid) {
      this.filter.list.push(this.form.value);
      this.filterSystem.markChanged();

      this.form.reset();
      this.disableAdd();
    }
  }

  public disableAdd(): void {
    if (this.filter.dictionary.data_field_alias == "Conversation UUID") {
      if(this.filter.list.length == 1) {
        this.isAddButtonDisabled = true;
        } else {
        this.isAddButtonDisabled = false;
      }
    }
  }

  public remove(index: number): void {
    this.filter.list.splice(index, 1);
    this.filterSystem.markChanged();
    this.disableAdd();
  }
}
