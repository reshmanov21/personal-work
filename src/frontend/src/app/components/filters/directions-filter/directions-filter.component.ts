import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-directions-filter',
  template: `<app-filter heading="Direction" [filters]="filtersService.directions"></app-filter>`,
  styles: [],
})
export class DirectionsFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
