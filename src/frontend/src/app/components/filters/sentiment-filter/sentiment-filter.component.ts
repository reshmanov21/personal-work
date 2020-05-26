import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-sentiment-filter',
  template: `
    <app-range-filter
      heading="Sentiment"
      [(from)]="filtersService.sentimentFrom"
      [(to)]="filtersService.sentimentTo"
      (valueChanged)="filtersService.refreshFilters()"
    ></app-range-filter>
  `,
  styles: [],
})
export class SentimentFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
