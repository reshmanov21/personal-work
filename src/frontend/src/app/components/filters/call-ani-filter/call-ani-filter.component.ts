import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-call-ani-filter',
  template: `
    <app-list-filter
      heading="Call ANI"
      [list]="filtersService.callAnis"
      (listChanged)="filtersService.refreshFilters()"
    ></app-list-filter>
  `,
  styles: [],
})
export class CallAniFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
