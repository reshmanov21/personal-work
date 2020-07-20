import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { of, Subject, Observable } from 'rxjs';
import { FiltersService } from 'src/app/services/filters.service';
import { Router, ActivatedRoute } from '@angular/router';
import { map, takeUntil } from 'rxjs/operators';
import { ChartService } from 'src/app/services/chart.service';
import { Loadable, Loading } from 'src/app/models/loading';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { ApiResult } from 'src/app/models/api-results';

export interface Motive {
  row_id: number;
  call_motive_a: string;
  call_motive_b: string;
  interaction_count: number;
  aht: number;
}

export interface MotiveNamed {
  'Motive A': string;
  'Motive B': string;
  Count: number;
  AHT: number;
}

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
  private _showBreakdown = false;

  private destroy$ = new Subject<void>();

  public get showBreakdown(): boolean {
    return this._showBreakdown;
  }

  public set showBreakdown(v: boolean) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { d: v ? 'table' : 'chart' },
      queryParamsHandling: 'merge',
    });
  }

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

  public motivesBreakdown$: Observable<ApiResult<MotiveNamed[]>>;

  constructor(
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
      .subscribe((tab) => (this._showBreakdown = tab === 'table'));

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

    this.motivesBreakdown$ = this.chartService.getChart<Motive>('interaction_motives').pipe(
      loadingMap((motive) =>
        motive
          .map(
            (m) =>
              ({
                'Motive A': m.call_motive_a,
                'Motive B': m.call_motive_b,
                Count: m.interaction_count,
                AHT: m.aht,
              } as MotiveNamed)
          )
          .filter((y) => y['Motive A'] || y['Motive B'])
      )
    );

    this.motivesALoading$ = this.chartService
      .getChart<MotiveA>('motive_a_interactions', of({ page: 1, pageSize: 10 }))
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
      .getChart<MotiveB>('motive_b_interactions', of({ page: 1, pageSize: 10 }))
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

  public get motiveClick(): any {
    return {
      'Motive A': (cell: string) => this.selectA(cell),
      'Motive B': (cell: string) => this.selectB(cell),
    };
  }

  public selectA(a: string): void {
    this.filtersService.filters.call_motive_a[a].selected = true;
    this.filtersService.updateFilters();
  }

  public selectB(b: string): void {
    this.filtersService.filters.call_motive_b[b].selected = true;
    this.filtersService.updateFilters();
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
