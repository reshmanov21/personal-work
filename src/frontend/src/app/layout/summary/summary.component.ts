import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { InteractionSummary } from 'src/app/models/interaction-summary';
import { faCircle, faEquals, faFilter } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styles: [],
})
export class SummaryComponent {
  faCircle = faCircle;
  faEquals = faEquals;
  faFilter = faFilter;

  constructor(public filtersService: FiltersService) {}

  public percent(value: InteractionSummary): string {
    if (!value) {
      return '0%';
    }

    return Math.round((value.filter_records / value.total_records) * 100) + '%';
  }
}
