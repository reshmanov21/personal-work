import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { of, Subject, Observable } from 'rxjs';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { FiltersService } from 'src/app/services/filters.service';
import { ChartService, PageNumbers } from 'src/app/services/chart.service';
import { groupByArray } from 'src/app/models/group-by-array';
import { Loading } from 'src/app/models/loading';

import { compareDesc } from 'date-fns';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { PaginationResult } from 'src/app/models/api-results';

export interface InteractionTimeline {
  row_id: number;
  interaction_count: number;
  call_recording_date: string;
}

export interface RccTimeline {
  row_id: number;
  rcc_name: string;
  interaction_count: number;
  call_recording_date: string;
}

export interface MotiveA {
  row_id: number;
  call_motive_a: string;
  interaction_count: number;
  call_recording_date: string;
}

export interface MotiveB {
  row_id: number;
  call_motive_b: string;
  interaction_count: number;
  call_recording_date: string;
}

@Component({
  selector: 'app-timelines',
  templateUrl: './timelines.component.html',
  styleUrls: ['./timelines.component.scss'],
})
export class TimelinesComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  private rccsChart: anychart.charts.Cartesian;
  private motivesAChart: anychart.charts.Cartesian;
  private motivesBChart: anychart.charts.Cartesian;
  private interactionVolumesChart: anychart.charts.Cartesian;

  public readonly pagination: Observable<PageNumbers> = of({ page: 1, pageSize: 1_000_000 });

  public rccLoading$: Observable<Loading>;
  public motivesALoading$: Observable<Loading>;
  public motivesBLoading$: Observable<Loading>;
  public interactionVolumeLoading$: Observable<Loading>;

  @ViewChild('rccs')
  set rccContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.rccsChart.container(v.nativeElement);
    this.rccsChart.draw();
  }

  @ViewChild('motivesA')
  set motivesAContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.motivesAChart.container(v.nativeElement);
    this.motivesAChart.draw();
  }

  @ViewChild('motivesB')
  set motivesBContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.motivesBChart.container(v.nativeElement);
    this.motivesBChart.draw();
  }

  @ViewChild('interactionVolumes')
  set interactionVolumesContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.interactionVolumesChart.container(v.nativeElement);
    this.interactionVolumesChart.draw();
  }

  constructor(
    private filtersService: FiltersService,
    private chartService: ChartService,
    public dictionary: DataDictionaryService
  ) {}

  ngOnInit(): void {
    this.rccsChart = anychart.line();
    this.motivesAChart = anychart.line();
    this.motivesBChart = anychart.line();
    this.interactionVolumesChart = anychart.column();

    this.setCommonChartVariables(this.rccsChart, (item: any) => {
      const rcc = this.rccsChart.getSeriesAt(item.itemIndex).name();
      this.filtersService.filters.rcc_name[rcc].selected = true;
      this.filtersService.updateFilters();
    });

    this.setCommonChartVariables(this.motivesAChart, (item: any) => {
      const a = this.motivesAChart.getSeriesAt(item.itemIndex).name();
      this.filtersService.filters.call_motive_a[a].selected = true;
      this.filtersService.updateFilters();
    });

    this.setCommonChartVariables(this.motivesBChart, (item: any) => {
      const b = this.motivesBChart.getSeriesAt(item.itemIndex).name();
      this.filtersService.filters.call_motive_b[b].selected = true;
      this.filtersService.updateFilters();
    });

    this.setCommonChartVariables(this.interactionVolumesChart);

    this.interactionVolumeLoading$ = this.chartService
      .getChart<InteractionTimeline>('interaction_timeline', of({ page: 0, pageSize: 0 }))
      .pipe(
        loadingMap((data) =>
          data
            .sort((a, b) =>
              compareDesc(new Date(b.call_recording_date), new Date(a.call_recording_date))
            )
            .map((x) => [x.call_recording_date, x.interaction_count])
        ),
        loadingTap((data) => {
          this.interactionVolumesChart.removeAllSeries();
          this.interactionVolumesChart.column(anychart.data.set(data));
        })
      );

    this.rccLoading$ = this.chartService
      .getChart<RccTimeline>('rcc_timeline', of({ page: 0, pageSize: 0 }))
      .pipe(
        loadingMap((rccs) => {
          const series = groupByArray(rccs, 'rcc_name').map((x) => ({
            name: x.key,
            data: anychart.data.set(
              x.values
                .sort((a, b) =>
                  compareDesc(new Date(b.call_recording_date), new Date(a.call_recording_date))
                )
                .map((v) => [v.call_recording_date, v.interaction_count])
            ),
          }));

          return series;
        }),
        loadingTap((data) => {
          this.rccsChart.removeAllSeries();

          data.forEach((v) => {
            this.rccsChart.line(v.data).name(v.name);
          });
        })
      );

    this.motivesALoading$ = this.chartService
      .getChart<MotiveA>('motive_a_timeline', of({ page: 0, pageSize: 0 }))
      .pipe(
        loadingMap((data) => {
          const series = groupByArray(data, 'call_motive_a')
            .filter((x) => !!x.key)
            .map((x) => ({
              name: x.key,
              data: anychart.data.set(
                x.values
                  .sort((a, b) =>
                    compareDesc(new Date(b.call_recording_date), new Date(a.call_recording_date))
                  )
                  .map((v) => [v.call_recording_date, v.interaction_count])
              ),
            }));

          return series;
        }),
        loadingTap((data) => {
          this.motivesAChart.removeAllSeries();

          data.forEach((v) => {
            this.motivesAChart.line(v.data).name(v.name);
          });
        })
      );

    this.motivesBLoading$ = this.chartService
      .getChart<MotiveB>('motive_b_timeline', of({ page: 0, pageSize: 0 }))
      .pipe(
        loadingMap((data) => {
          const series = groupByArray(data, 'call_motive_b')
            .filter((x) => !!x.key)
            .map((x) => ({
              name: x.key,
              data: anychart.data.set(
                x.values
                  .sort((a, b) =>
                    compareDesc(new Date(b.call_recording_date), new Date(a.call_recording_date))
                  )
                  .map((v) => [v.call_recording_date, v.interaction_count])
              ),
            }));

          return series;
        }),
        loadingTap((data) => {
          this.motivesBChart.removeAllSeries();

          data.forEach((v) => {
            this.motivesBChart.line(v.data).name(v.name);
          });
        })
      );
  }

  ngOnDestroy(): void {
    this.rccsChart.dispose();
    this.rccsChart = undefined;

    this.motivesAChart.dispose();
    this.motivesAChart = undefined;

    this.motivesBChart.dispose();
    this.motivesBChart = undefined;

    this.interactionVolumesChart.dispose();
    this.interactionVolumesChart = undefined;

    this.destroy$.next();
    this.destroy$.complete();
  }

  private setCommonChartVariables(
    chart: anychart.charts.Cartesian,
    clickCallback?: (item: any) => void
  ): void {
    chart.background('transparent').credits().enabled(false);

    chart.crosshair().enabled(true).yLabel(false).yStroke(null);

    chart.tooltip().positionMode('point');

    if (clickCallback) {
      chart
        .legend()
        .enabled(true)
        .position('bottom')
        .align('left')
        .itemsLayout('horizontal-expandable')
        .fontSize(10)
        .iconSize(10)
        .padding(['10px', 0, 0, 0])
        .listen('legendItemDblclick', clickCallback);
    } else {
      chart.legend().enabled(false);
    }
  }
}
