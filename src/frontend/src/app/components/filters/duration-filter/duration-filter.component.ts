import { Component, OnInit } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-duration-filter',
  template: `<app-range-filter
    heading="Duration"
    timescale="seconds"
    [(from)]="filtersService.durationFrom"
    [(to)]="filtersService.durationTo"
    (valueChanged)="filtersService.refreshFilters()"
  ></app-range-filter>`,
  styles: [],
})
export class DurationFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
