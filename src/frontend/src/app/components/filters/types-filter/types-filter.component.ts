import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-types-filter',
  template: ` <app-filter heading="Type" [filters]="filtersService.types"></app-filter>`,
  styles: [],
})
export class TypesFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
