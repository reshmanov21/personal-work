import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-call-xuc-id-filter',
  template: `
    <app-list-filter
      heading="Call XUC ID"
      [list]="filtersService.callXucIds"
      (listChanged)="filtersService.refreshFilters()"
    ></app-list-filter>
  `,
  styles: [],
})
export class CallXucIdFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
