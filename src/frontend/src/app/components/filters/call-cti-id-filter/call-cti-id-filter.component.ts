import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-call-cti-id-filter',
  template: `
    <app-list-filter
      heading="Call CTI ID"
      [list]="filtersService.callCtiIds"
      (listChanged)="filtersService.refreshFilters()"
    ></app-list-filter>
  `,
  styles: [],
})
export class CallCtiIdFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
