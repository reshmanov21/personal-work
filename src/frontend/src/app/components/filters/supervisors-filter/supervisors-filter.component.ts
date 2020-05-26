import { Component, OnDestroy, ViewChild, OnInit } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { FilterComponent } from 'src/app/layout/filters/filter/filter.component';

@Component({
  selector: 'app-supervisors-filter',
  template: `<app-filter
    heading="Supervisors"
    [filters]="filtersService.supervisors"
  ></app-filter>`,
  styles: [],
})
export class SupervisorsFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
