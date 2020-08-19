import { Component, ViewChild, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { Subject, Observable } from 'rxjs';

import {
  faCircle,
  faFilter,
  faPercent,
  faCheck,
  faExclamation,
  faClock,
} from '@fortawesome/free-solid-svg-icons';

import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { FiltersService } from 'src/app/services/filters.service';
import { ChartService } from 'src/app/services/chart.service';
import { Loadable } from 'src/app/models/loading';
import { ApiResult } from 'src/app/models/api-results';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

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
export class DashboardComponent implements OnInit, OnDestroy {
  faCircle = faCircle;
  faClock = faClock;
  faFilter = faFilter;
  faPercent = faPercent;
  faCheck = faCheck;
  faExclamation = faExclamation;

  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();

  private mapChart: anychart.charts.Map;

  public rccClick = [(data: string) => this.selectRcc(data)];

  public rccDisclosures$: Observable<ApiResult<RccNamed[]>>;
  public mapData$: Observable<Loadable<any[]>>;

  @ViewChild('mapContainer')
  public mapChartContainer: ElementRef<HTMLElement>;

  private clicked = (_: any) => {};

  constructor(
    private chartService: ChartService,
    public filtersService: FiltersService,
    public dictionary: DataDictionaryService
  ) {}

  ngOnInit(): void {
    this.mapChart = anychart
      .map()
      .geoData('anychart.maps.united_states_of_america')
      .interactivity({ selectionMode: 'none' })
      .geoIdField('name');

    this.mapChart.credits().enabled(false);

    this.mapChart.listen('pointClick', (e: any) => this.clicked(e));

    this.rccDisclosures$ = this.chartService.getChart<Rcc>('rcc_summary').pipe(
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

    this.mapData$ = this.chartService.getChart<StateTimes>('daniel_test_ave_time_per_org').pipe(
      loadingTap((raw) => {
        const data = raw.map((x) => ({
          id: x.state,
          value: x.avg_time,
        }));

        this.mapChart?.dispose();

        this.mapChart = anychart
          .map()
          .geoData('anychart.maps.united_states_of_america')
          .interactivity({ selectionMode: 'none' })
          .geoIdField('name');

        this.mapChart.container(this.mapChartContainer.nativeElement).draw();

        this.mapChart.credits().enabled(false);

        this.mapChart.listen('pointDblClick', (e: any) => this.clicked(e));

        const series = this.mapChart
          .choropleth(data)
          .geoIdField('name')
          .colorScale(anychart.scales.linearColor('#f2f2f2', '#42a5f5', '#1976d2'));

        series.hovered().fill(series.fill()).stroke(series.stroke());

        this.clicked = (e) => {
          const state = data[e.pointIndex];
          this.filtersService.filters.customer_state[state.id].selected = true;
          this.filtersService.updateFilters();
        };
      })
    );
  }

  ngOnDestroy(): void {
    this.mapChart.dispose();
    this.mapChart = undefined;

    this.destroy$.next();
    this.destroy$.complete();
  }

  public selectRcc(rcc: string): void {
    this.filtersService.filters.rcc_name[rcc].selected = true;
    this.filtersService.updateFilters();
  }
}
