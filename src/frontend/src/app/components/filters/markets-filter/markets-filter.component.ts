import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-markets-filter',
  template: `<app-filter heading="Markets" [filters]="filtersService.markets"></app-filter>`,
  styles: [],
})
export class MarketsFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
