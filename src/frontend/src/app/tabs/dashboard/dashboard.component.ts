import { Component } from '@angular/core';

import {
  faCircle,
  faFilter,
  faPercent,
  faCheck,
  faExclamation,
  faClock,
} from '@fortawesome/free-solid-svg-icons';

import { loadingMap } from 'src/app/map-with-loading';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';

interface FilterTotals {
  filter_records: number;
  average_call_duration: number;
  calls_with_rcc: number;
  percent_with_rcc: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  faCircle = faCircle;
  faClock = faClock;
  faFilter = faFilter;
  faPercent = faPercent;
  faCheck = faCheck;
  faExclamation = faExclamation;

  public readonly summary$ = this.filterSystem
    .getChart<FilterTotals>('system.dashboard.kpi_summary')
    .pipe(loadingMap((result) => result[0]));

  constructor(public readonly filterSystem: InteractionFilterSystemService) {}
}
