import { Component, OnInit } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-customer-numbers-filter',
  template: `
    <app-list-filter
      heading="Customer Number"
      [list]="filtersService.customerNumbers"
      (listChanged)="filtersService.refreshFilters()"
    ></app-list-filter>
  `,
  styles: [],
})
export class CustomerNumbersFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
