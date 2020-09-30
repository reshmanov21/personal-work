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
import { FiltersService } from 'src/app/services/filters.service';
import { ChartService } from 'src/app/services/chart.service';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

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

  public readonly rccDisclosures$ = this.chartService
    .getChartBasic<Rcc>('rcc_summary')
    .pipe(
      loadingMap((results) =>
        results.map(({ rcc_hit_percent, ...rest }) => ({ ...rest, 'Hit %': rcc_hit_percent }))
      )
    );

  public readonly summary$ = this.chartService
    .getChartBasic<FilterTotals>('system.dashboard.kpi_summary')
    .pipe(loadingMap((result) => result[0]));

  constructor(
    private chartService: ChartService,
    public filtersService: FiltersService,
    public dictionary: DataDictionaryService
  ) {}

  public selectRcc(rcc: string): void {
    this.filtersService.setFilter(FilterNames.rcc_name, rcc);
    this.filtersService.updateFilters();
  }
}
