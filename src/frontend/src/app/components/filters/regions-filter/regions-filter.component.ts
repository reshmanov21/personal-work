import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-regions-filter',
  template: `<app-filter heading="Regions" [filters]="filtersService.regions"></app-filter>`,
  styles: [],
})
export class RegionsFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
