import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-days-of-the-week-filter',
  template: `<app-filter
    heading="Days of the week"
    [filters]="filtersService.daysOfTheWeek"
  ></app-filter>`,
  styles: [],
})
export class DaysOfTheWeekFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
