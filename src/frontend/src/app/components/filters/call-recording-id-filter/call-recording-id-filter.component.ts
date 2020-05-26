import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-call-recording-id-filter',
  template: `
    <app-list-filter
      heading="Call Recording ID"
      [list]="filtersService.callRecordingIds"
      (listChanged)="filtersService.refreshFilters()"
    ></app-list-filter>
  `,
  styles: [],
})
export class CallRecordingIdFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
