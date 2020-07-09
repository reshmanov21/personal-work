import { Component, ViewChild, ElementRef, OnDestroy, OnInit, AfterViewInit } from '@angular/core';
import { of, Subject, Observable } from 'rxjs';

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
import { ChartService, emptyUserFilters } from 'src/app/services/chart.service';
import { Loadable } from 'src/app/models/loading';
import { tap } from 'rxjs/operators';
import { ApiResult } from 'src/app/models/api-results';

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

  private destroy$ = new Subject<void>();

  private mapChart: anychart.charts.Map;
  private scoreChart: anychart.charts.CircularGauge;

  @ViewChild('scoreContainer')
  set scoreContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.scoreChart.container(v.nativeElement).draw();
  }

  @ViewChild('mapContainer')
  set mapChartContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.mapChart.container(v.nativeElement).draw();
  }

  public rccDisclosures$: Observable<ApiResult<RccNamed[]>>;
  public mapData$: Observable<Loadable<any[]>>;

  private clicked = (_: any) => {};

  constructor(private chartService: ChartService, public filtersService: FiltersService) {}

  ngOnInit(): void {
    this.scoreChart = anychart.gauges.circular();
    this.mapChart = anychart
      .map()
      .geoData('anychart.maps.united_states_of_america')
      .interactivity({ selectionMode: 'none' })
      .geoIdField('name');

    this.mapChart.listen('pointClick', (e: any) => this.clicked(e));

    this.scoreChart
      .background('transparent')
      .title('Score')
      .startAngle(270)
      .sweepAngle(180)
      .needle(0)
      .enabled(true)
      .startRadius('-5%')
      .endRadius('80%')
      .middleRadius(0)
      .startWidth('0.1%')
      .endWidth('0.1%')
      .middleWidth('5%');

    this.scoreChart.title().fontSize('8px');

    const axis = this.scoreChart.axis().startAngle(270).sweepAngle(180);

    axis.labels().enabled(false);

    (axis.scale().minimum(0) as anychart.scales.Linear).maximum(100);

    axis.minorTicks().enabled(false);
    axis.ticks().enabled(false);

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
      ),
      // TODO: rcc score chart api
      loadingTap(() => this.scoreChart.data([20]))
    );

    this.mapData$ = this.chartService
      .getChart<StateTimes>(
        'daniel_test_ave_time_per_org',
        undefined,
        of({ chart_config: [], user_filters: emptyUserFilters })
      )
      .pipe(
        loadingTap((raw) => {
          const data = raw.map((x) => ({
            id: x.state,
            value: x.avg_time,
          }));

          const series = this.mapChart
            .choropleth(data)
            .geoIdField('name')
            .colorScale(anychart.scales.linearColor('#f2f2f2', '#42a5f5', '#1976d2'));

          series.hovered().fill(series.fill()).stroke(series.stroke());

          this.clicked = (e) => {
            const state = data[e.pointIndex];
            this.filtersService.states.find((x) => x.key === state.id).selected = true;
            this.filtersService.updateFilters();
          };
        })
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public get rccClick(): any {
    return { Name: (data: string, _: RccNamed) => this.selectRcc(data) };
  }

  public selectRcc(rcc: string): void {
    this.filtersService.filters.rcc_name[rcc].selected = true;
    this.filtersService.updateFilters();
  }
}
