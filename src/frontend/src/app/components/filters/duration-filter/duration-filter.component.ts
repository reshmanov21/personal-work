import { Component, OnInit } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-duration-filter',
  template: `<app-range-filter
    heading="Duration"
    [isSeconds]="true"
    [(from)]="filtersService.durationFrom"
    [(to)]="filtersService.durationTo"
    (valueChanged)="filtersService.updateFilters()"
  ></app-range-filter>`,
  styles: [],
})
export class DurationFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
