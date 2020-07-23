import { Component, ViewChild, Input, AfterViewInit, OnDestroy } from '@angular/core';
import { NgForm } from '@angular/forms';

import { FilterComponent } from '../filter/filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-list-filter',
  template: `
    <app-filter #filter [heading]="heading" [selectedValues]="displayValues">
      <form #f="ngForm" (ngSubmit)="add(f)">
        <div class="flex items-stretch justify-between">
          <input
            name="number"
            ngModel
            required
            autofocus="true"
            class="form-input outline-none"
            [placeholder]="heading"
            [ngClass]="{
              'border-red-500 text-red-500': f.dirty && !f.valid
            }"
          />
          <button class="ml-4 btn">Add</button>
        </div>
      </form>
      <ul class="mt-4 p-0 list-none overflow-y-auto">
        <li *ngIf="list.length === 0" class="text-gray-400">Add a {{ heading }} to filter on</li>
        <li *ngFor="let item of list; let index = index">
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
export class ListFilterComponent implements AfterViewInit, OnDestroy {
  @ViewChild(FilterComponent)
  private filter: FilterComponent;

  public readonly displayValues = this.filtersService.filterChanges$.pipe(map(() => this.list));

  @Input()
  public heading: string;

  @Input()
  public list: string[];

  constructor(private filtersService: FiltersService) {}

  ngAfterViewInit(): void {
    if (this.list.length === 0) {
      this.filter.openPopup();
    }
  }

  ngOnDestroy(): void {
    if (this.list.length > 0) {
      this.list.splice(0);
    }

    this.filtersService.updateFilters();
  }

  public add(f: NgForm): void {
    if (f.valid) {
      this.list.push(f.value.number);
      f.control.reset();
      this.filtersService.updateFilters();
    }
  }

  public remove(index: number): void {
    this.list.splice(index, 1);
    this.filtersService.updateFilters();
  }
}
