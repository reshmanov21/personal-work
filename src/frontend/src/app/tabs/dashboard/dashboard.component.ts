import { Component, Inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import {
  faCircle,
  faFilter,
  faPercent,
  faCheck,
  faExclamation,
  faClock,
} from '@fortawesome/free-solid-svg-icons';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

import { loadingMap } from 'src/app/map-with-loading';
import {
  FilterNames,
  InteractionFilterSystemService,
} from 'src/app/services/interaction-filter-system.service';

interface FilterTotals {
  filter_records: number;
  average_call_duration: number;
  calls_with_rcc: number;
  percent_with_rcc: number;
}

interface Rcc {
  row_id: number;
  rcc_name: string;
  rcc_required: number;
  rcc_present: number;
  rcc_hit: number;
  rcc_miss: number;
  rcc_hit_percent: string;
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

  public readonly rccClick = [(rcc: string) => this.selectRcc(rcc)];

  public readonly rccDisclosures$ = this.filterSystem
    .getChart<Rcc>('rcc_summary')
    .pipe(
      loadingMap((results) =>
        results.map(({ rcc_hit_percent, ...rest }) => ({ ...rest, 'Hit %': rcc_hit_percent }))
      )
    );

  public readonly summary$ = this.filterSystem
    .getChart<FilterTotals>('system.dashboard.kpi_summary')
    .pipe(loadingMap((result) => result[0]));

  constructor(public readonly filterSystem: InteractionFilterSystemService) {}

  public selectRcc(rcc: string): void {
    this.filterSystem.setFilter(FilterNames.rcc_name, rcc);
    this.filterSystem.updateFilters();
  }
}
