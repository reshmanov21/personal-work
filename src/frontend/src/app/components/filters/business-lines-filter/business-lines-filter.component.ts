import { Component, OnInit } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-business-lines-filter',
  template: `<app-filter
    heading="Business Lines"
    [filters]="filtersService.businessLines"
  ></app-filter>`,
  styles: [],
})
export class BusinessLinesFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
