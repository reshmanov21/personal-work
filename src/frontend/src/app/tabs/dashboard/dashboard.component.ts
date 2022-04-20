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

import { of } from 'rxjs';

import { ChartConfig, ConfigNameValue, ConfigItemNames } from 'src/app/models/filters-system';
import { parseMetadata } from 'src/app/models/chart';
import { map } from 'rxjs/operators';

// interface FilterTotals {
//   filter_records: number;
//   average_call_duration: number;
//   calls_with_rcc: number;
//   percent_with_rcc: number;
// }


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

  // console;
  // alert;
  //public readonly topTenResults = of({ page: 1, pageSize: 18 });


  kpi_1_conf$ = this.filterSystem.getChartConfig('system.dashboard.kpi_summary.box1').pipe(map((config) => parseMetadata(config.chart_config)))
  kpi_1_data$ = this.filterSystem.getChart<any>('system.dashboard.kpi_summary.box1').pipe(loadingMap((result) => result[0]), map((result) => result.hasOwnProperty('data') ? Object.values(result.data)[0] : result))
  kpi_2_conf$ = this.filterSystem.getChartConfig('system.dashboard.kpi_summary.box2').pipe(map((config) => parseMetadata(config.chart_config)))
  kpi_2_data$ = this.filterSystem.getChart<any>('system.dashboard.kpi_summary.box2').pipe(loadingMap((result) => result[0]), map((result) => result.hasOwnProperty('data') ? Object.values(result.data)[0] : result))
  kpi_3_conf$ = this.filterSystem.getChartConfig('system.dashboard.kpi_summary.box3').pipe(map((config) => parseMetadata(config.chart_config)))
  kpi_3_data$ = this.filterSystem.getChart<any>('system.dashboard.kpi_summary.box3').pipe(loadingMap((result) => result[0]), map((result) => result.hasOwnProperty('data') ? Object.values(result.data)[0] : result))
  kpi_4_conf$ = this.filterSystem.getChartConfig('system.dashboard.kpi_summary.box4').pipe(map((config) => parseMetadata(config.chart_config)))
  kpi_4_data$ = this.filterSystem.getChart<any>('system.dashboard.kpi_summary.box4').pipe(loadingMap((result) => result[0]), map((result) => result.hasOwnProperty('data') ? Object.values(result.data)[0] : result))



  constructor(public readonly filterSystem: InteractionFilterSystemService) {
    this.kpi_1_conf$.subscribe(val => console.log("1",val));
    this.kpi_1_data$.subscribe(val => console.log("1",val));
    // this.kpi_2_conf$.subscribe(val => console.log("2",val));
    // this.kpi_2_data$.subscribe(val => console.log("2",val));
    // this.kpi_3_conf$.subscribe(val => console.log("3",val));
    // this.kpi_3_data$.subscribe(val => console.log("3",val));
    // this.kpi_4_conf$.subscribe(val => console.log("4",val));
    // this.kpi_4_data$.subscribe(val => console.log("4",val));

    // this.console = window.console;
    // this.alert = window.alert;

  }
}
