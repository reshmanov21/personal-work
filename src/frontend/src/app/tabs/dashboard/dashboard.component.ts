import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';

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
import { ApiResult } from 'src/app/models/api-results';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';

export interface Rcc {
  row_id: number;
  rcc_name: string;
  rcc_required: number;
  rcc_present: number;
  rcc_hit: number;
  rcc_miss: number;
  rcc_hit_percent: number;
}

export interface RccNamed {
  Name: string;
  Required: number;
  Present: number;
  Hit: number;
  'Hit %': number;
  Miss: number;
}

export interface StateTimes {
  row_id: number;
  state: string;
  avg_time: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  faCircle = faCircle;
  faClock = faClock;
  faFilter = faFilter;
  faPercent = faPercent;
  faCheck = faCheck;
  faExclamation = faExclamation;

  public rccClick = [(rcc: string) => this.selectRcc(rcc)];

  public rccDisclosures$: Observable<ApiResult<RccNamed[]>>;

  constructor(
    private chartService: ChartService,
    public filtersService: FiltersService,
    public dictionary: DataDictionaryService
  ) {}

  ngOnInit(): void {
    this.rccDisclosures$ = this.chartService.getChartBasic<Rcc>('rcc_summary').pipe(
      loadingMap((x) =>
        x.map((d) => ({
          Name: d.rcc_name,
          Required: d.rcc_required,
          Present: d.rcc_present,
          Miss: d.rcc_miss,
          Hit: d.rcc_hit,
          'Hit %': d.rcc_hit_percent,
        }))
      )
    );
  }

  public selectRcc(rcc: string): void {
    this.filtersService.filters.rcc_name[rcc].selected = true;
    this.filtersService.updateFilters();
  }
}
