import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-call-dnis-filter',
  template: `
    <app-list-filter
      heading="Call DNIS"
      [list]="filtersService.callDnis"
      (listChanged)="filtersService.refreshFilters()"
    ></app-list-filter>
  `,
  styles: [],
})
export class CallDnisFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
