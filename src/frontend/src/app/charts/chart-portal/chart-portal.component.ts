import {
  Component,
  Input,
  OnDestroy,
  ComponentRef,
  OnInit,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  Inject,
} from '@angular/core';
import { ReplaySubject, Subject, of, Observable } from 'rxjs';
import { switchMap, tap, map, takeUntil, filter, startWith } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';
import { faEdit, faRedo } from '@fortawesome/free-solid-svg-icons';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { MapChartComponent, MapTypeKey } from 'src/app/charts/map-chart/map-chart.component';
import { ChartMetadata, ChartSize, parseMetadata, Chart } from 'src/app/models/chart';
import { loadingTap, pagniationTap } from 'src/app/map-with-loading';
import { KpiChartComponent, KpiTypeKey } from '../kpi-chart/kpi-chart.component';
import { SankeyChartComponent, SankeyTypeKey } from '../sankey-chart/sankey-chart.component';
import {
  CartesianChartComponent,
  LineChartTypeKey,
  BarChartTypeKey,
  ColumnChartTypeKey,
} from '../cartesian-chart/cartesian-chart.component';
import { TableChartComponent, TableTypeKey } from '../table-chart/table-chart.component';
import { PaginationResult } from 'src/app/models/api-results';
import { FilterSystem, Pagination } from 'src/app/models/filters-system';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-chart-portal',
  template: `
    <div
      class="text-sm uppercase text-center font-bold text-gray-500"
      [class.mb-2]="showDisplayName && chartmeta && chartmeta['display.name']"
    >
      {{ showDisplayName ? chartmeta && chartmeta['display.name'] : '' }}
    </div>
    <div *ngIf="chartData" class="z-10 col-start-1 row-start-2 pointer-events-none">
      <app-alert [loading]="chartData"></app-alert>
    </div>
    <div class="col-start-1 row-start-2">
      <ng-template
        *ngIf="!chartData.warn && !chartData.error"
        [cdkPortalOutlet]="chartPortal"
        (attached)="portalAttached($event)"
      ></ng-template>
    </div>
  `,
  styles: [
    `
      :host {
        display: grid;
        width: 100%;
        height: 100%;
        grid-template-rows: auto 1fr;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartPortalComponent implements OnInit, OnDestroy {
  faEdit = faEdit;
  faRedo = faRedo;

  private readonly destroy$ = new Subject<void>();

  private chartInstanceAttached$ = new ReplaySubject<Chart<unknown>>(1);

  public chartPortal: ComponentPortal<Chart<unknown>>;
  public chartName$ = new ReplaySubject<string>(1);
  public chartData: Loading;

  public chartmeta: ChartMetadata;
  public availableSizes: ChartSize[];

  @Input()
  public showDisplayName = true;

  @Input()
  public set chartName(v: string) {
    if (v) {
      this.chartName$.next(v);
    }
  }

  @Input()
  public pagination: Observable<Pagination>;

  @Input()
  public overrides: Observable<unknown>;

  @Output()
  public paginationData = new EventEmitter<PaginationResult>();

  constructor(
    @Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.chartName$
      .pipe(
        filter((name) => !!name),
        switchMap((name) =>
          this.filterSystem.getChartConfig(name).pipe(
            map((x) => ({ loading: false, data: x.chart_config })),
            startWith({ loading: true }),
            loadingTap((config) => {
              this.chartmeta = parseMetadata(config);

              let type: ComponentType<Chart<unknown>>;

              if (
                this.chartmeta.type === BarChartTypeKey ||
                this.chartmeta.type === LineChartTypeKey ||
                this.chartmeta.type === ColumnChartTypeKey
              ) {
                type = CartesianChartComponent;
              } else if (this.chartmeta.type === MapTypeKey) {
                type = MapChartComponent;
              } else if (this.chartmeta.type === KpiTypeKey) {
                type = KpiChartComponent;
              } else if (this.chartmeta.type === SankeyTypeKey) {
                type = SankeyChartComponent;
              } else if (this.chartmeta.type === TableTypeKey) {
                type = TableChartComponent;
              }

              if (type) {
                this.chartPortal = new ComponentPortal(type);
                this.cd.detectChanges();
              }
            }),
            switchMap((result) => {
              if (result.loading) {
                return of({ loading: true });
              }

              return this.filterSystem
                .getChart<unknown>(
                  name,
                  this.pagination?.pipe(tap(() => this.cd.markForCheck())),
                  this.overrides?.pipe(tap(() => this.cd.markForCheck()))
                )
                .pipe(
                  pagniationTap((pagination) => this.paginationData.emit(pagination)),
                  switchMap((data) => {
                    if (!data.data) {
                      return of(data);
                    }

                    return this.chartInstanceAttached$.pipe(
                      tap((instance) => {
                        instance.updateData(data.data);
                      }),
                      map(() => data)
                    );
                  })
                );
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.chartData = result;
        this.cd.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.chartInstanceAttached$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public portalAttached(portal: ComponentRef<Chart<unknown>>): void {
    this.availableSizes = portal.instance.availableSizes;
    portal.instance.updateMetadata(this.chartmeta);

    this.chartInstanceAttached$.next(portal.instance);
  }
}
