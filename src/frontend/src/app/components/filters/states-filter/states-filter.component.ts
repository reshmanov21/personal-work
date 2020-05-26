import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-states-filter',
  template: `<app-filter heading="States" [filters]="filtersService.states"></app-filter>`,
  styles: [],
})
export class StatesFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
