import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-transfers-filter',
  template: `
    <app-range-filter
      heading="Transfers"
      [(from)]="filtersService.transferCountFrom"
      [(to)]="filtersService.transferCountTo"
      (valueChanged)="filtersService.refreshFilters()"
    ></app-range-filter>
  `,
  styles: [],
})
export class TransfersFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
