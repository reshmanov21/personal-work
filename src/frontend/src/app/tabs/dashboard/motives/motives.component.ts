import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { of, Subject, Observable } from 'rxjs';
import { FiltersService } from 'src/app/services/filters.service';
import { Router, ActivatedRoute } from '@angular/router';
import { map, takeUntil } from 'rxjs/operators';
import { ChartService } from 'src/app/services/chart.service';
import { Loadable, Loading } from 'src/app/models/loading';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { ApiResult } from 'src/app/models/api-results';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

export interface MotiveA {
  row_id: number;
  call_motive_a: string;
  interaction_count: number;
}

export interface MotiveB {
  row_id: number;
  call_motive_b: string;
  interaction_count: number;
}

@Component({
  selector: 'app-motives',
  templateUrl: './motives.component.html',
})
export class MotivesComponent implements OnInit, OnDestroy {
  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();

  public showBreakdown = false;

  @ViewChild('motivesA')
  set motivesAContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.motivesAChart.container(v.nativeElement).draw();
  }

  @ViewChild('motivesB')
  set motivesBContainer(v: ElementRef<HTMLElement>) {
    if (!v) {
      return;
    }

    this.motivesBChart.container(v.nativeElement).draw();
  }

  private motivesAChart: anychart.charts.Cartesian;
  private motivesBChart: anychart.charts.Cartesian;

  public motivesALoading$: Observable<Loading>;
  public motivesBLoading$: Observable<Loading>;

  public motivesBreakdown$: Observable<ApiResult<unknown[]>>;

  public motiveClick = [(cell: string) => this.selectA(cell), (cell: string) => this.selectB(cell)];

  constructor(
    public dictionary: DataDictionaryService,
    private route: ActivatedRoute,
    private router: Router,
    private chartService: ChartService,
    private filtersService: FiltersService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map((q) => q.get('d')),
        takeUntil(this.destroy$)
      )
      .subscribe((tab) => (this.showBreakdown = tab === 'table'));

    this.motivesAChart = this.newChart();

    this.motivesAChart.listen('pointClick', (item: any) => {
      const name = item.point.get('x');
      this.filtersService.filters.call_motive_a[name].selected = true;
      this.filtersService.updateFilters();
    });

    this.motivesBChart = this.newChart();

    this.motivesBChart.listen('pointClick', (item: any) => {
      const name = item.point.get('x');
      this.filtersService.filters.call_motive_b[name].selected = true;
      this.filtersService.updateFilters();
    });

    this.motivesBreakdown$ = this.chartService.getChart('interaction_motives');

    this.motivesALoading$ = this.chartService
      .getChartBasic<MotiveA>('motive_a_interactions', { page: 1, pageSize: 10 })
      .pipe(
        loadingTap((result) => {
          const data = result
            .map((d) => {
              return { x: d.call_motive_a, value: d.interaction_count };
            })
            .filter((motive) => motive.x);

          this.motivesAChart.data(data);
        })
      );

    this.motivesBLoading$ = this.chartService
      .getChartBasic<MotiveB>('motive_b_interactions', { page: 1, pageSize: 10 })
      .pipe(
        loadingTap((result) => {
          const data = result
            .map((d) => {
              return { x: d.call_motive_b, value: d.interaction_count };
            })
            .filter((motive) => motive.x);

          this.motivesBChart.data(data);
        })
      );
  }

  ngOnDestroy(): void {
    this.motivesAChart.dispose();
    this.motivesAChart = undefined;
    this.motivesBChart.dispose();
    this.motivesBChart = undefined;

    this.destroy$.next();
    this.destroy$.complete();
  }

  public selectA(a: string): void {
    this.filtersService.filters.call_motive_a[a].selected = true;
    this.filtersService.updateFilters();
  }

  public selectB(b: string): void {
    this.filtersService.filters.call_motive_b[b].selected = true;
    this.filtersService.updateFilters();
  }

  public toggleBreakdown(): void {
    this.showBreakdown = !this.showBreakdown;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { d: this.showBreakdown ? 'table' : 'chart' },
      queryParamsHandling: 'merge',
    });
  }

  private newChart(): anychart.charts.Cartesian {
    const chart = anychart.bar().background('transparent');

    chart
      .xAxis()
      .labels()
      .width(150)
      .fontSize(10)
      .hAlign('right')
      .wordWrap('break-word')
      .wordBreak('break-all');

    chart.credits().enabled(false);

    return chart;
  }
}
