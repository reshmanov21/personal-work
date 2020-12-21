import {
  Component,
  Input,
  OnDestroy,
  ComponentRef,
  OnInit,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  Inject,
  ChangeDetectionStrategy,
  ViewChild,
} from '@angular/core';
import { ReplaySubject, Subject, of, Observable, combineLatest } from 'rxjs';
import { switchMap, tap, map, takeUntil, filter, startWith, take } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';
import { faChevronDown, faEdit, faRedo } from '@fortawesome/free-solid-svg-icons';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { MapChartComponent, MapTypeKey } from 'src/app/charts/map-chart/map-chart.component';
import { ChartMetadata, parseMetadata, Chart } from 'src/app/models/chart';
import { loadingTap, pagniationTap } from 'src/app/map-with-loading';
import { PaginationResult } from 'src/app/models/api-results';
import { ChartConfig, Export, FilterSystem, Pagination } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import {
  BarChartTypeKey,
  LineChartTypeKey,
  ColumnChartTypeKey,
  CartesianChartComponent,
} from 'src/app/charts/cartesian-chart/cartesian-chart.component';
import { KpiTypeKey, KpiChartComponent } from 'src/app/charts/kpi-chart/kpi-chart.component';
import {
  SankeyTypeKey,
  SankeyChartComponent,
} from 'src/app/charts/sankey-chart/sankey-chart.component';
import {
  TableTypeKey,
  TableChartComponent,
} from 'src/app/charts/table-chart/table-chart.component';
import {
  ChartExportComponent,
  ChartExportBottomSheetInjectionData,
} from '../chart-export/chart-export.component';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { ExportEditComponent } from '../export-edit/export-edit.component';
import { ErrorService } from 'src/app/services/error.service';
import {
  TagCloudTypeKey,
  TagCloudChartComponent,
} from 'src/app/charts/tag-cloud-chart/tag-cloud-chart.component';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartComponent implements OnInit, OnDestroy {
  faChevronDown = faChevronDown;
  faEdit = faEdit;
  faRedo = faRedo;

  private readonly destroy$ = new Subject<void>();

  private chartInstanceAttached$ = new ReplaySubject<Chart<unknown>>(1);

  public chartPortal: ComponentPortal<Chart<unknown>>;
  public chartName$ = new ReplaySubject<string>(1);
  public chartData: Loading;

  public chartmeta: ChartMetadata;

  @Input()
  public title: string;

  @Input()
  public set chartName(v: string) {
    if (v) {
      this.chartName$.next(v);
    }
  }

  @Input()
  public pagination: Pagination | Observable<Pagination>;

  @Input()
  public overrides: Partial<ChartConfig & unknown> | Observable<Partial<ChartConfig & unknown>>;

  @Input()
  public allowExport = true;

  @Input()
  public gridstackDraggable = false;

  @Output()
  public paginationData = new EventEmitter<PaginationResult>();

  @ViewChild(DropdownComponent)
  public menu: DropdownComponent;

  public get chartTitle(): string {
    return (
      this.title ||
      (this.chartmeta &&
        (this.filterSystem.aliasOf[this.chartmeta['display.title']] ||
          this.chartmeta['display.title']))
    );
  }

  public get gridTemplateRows(): string {
    return this.chartTitle ? 'auto 1fr' : '1fr';
  }

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private readonly errorService: ErrorService,
    private readonly bottomSheet: MatBottomSheet,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.chartName$
      .pipe(
        filter((name) => !!name),
        switchMap((name) =>
          this.filterSystem.getChartConfig(name).pipe(
            map((x) => {
              if (!x) {
                const error = `Failed to get config for chart '${name}'`;
                this.errorService.setError(error);

                return { loading: false, error };
              } else {
                return { loading: false, data: x.chart_config };
              }
            }),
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
              } else if (this.chartmeta.type === TagCloudTypeKey) {
                type = TagCloudChartComponent;
              }

              if (type) {
                this.chartPortal = new ComponentPortal(type);
                this.cd.detectChanges();
              }
            }),
            switchMap((result) => {
              if (!result.data) {
                return of(result);
              }

              if (
                !this.pagination &&
                (this.chartmeta['pagination.page'] || this.chartmeta['pagination.pageSize'])
              ) {
                this.pagination = {} as Pagination;

                if (this.chartmeta['pagination.pageSize']) {
                  this.pagination.pageSize = +this.chartmeta['pagination.pageSize'];
                }

                if (this.chartmeta['pagination.page']) {
                  this.pagination.page = +this.chartmeta['pagination.page'];
                }
              }

              return this.filterSystem
                .getChart<unknown>(
                  name,
                  this.pagination instanceof Observable
                    ? this.pagination?.pipe(tap(() => this.cd.markForCheck()))
                    : this.pagination,
                  this.overrides instanceof Observable
                    ? this.overrides?.pipe(tap(() => this.cd.markForCheck()))
                    : this.overrides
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
    portal.instance.updateMetadata(this.chartmeta);

    this.chartInstanceAttached$.next(portal.instance);
  }

  public closeMenu(): void {
    this.menu.close();
  }

  public exportData(advanced: boolean): void {
    this.menu.close();

    if (!this.allowExport) {
      return;
    }

    combineLatest([
      this.chartName$,
      this.pagination instanceof Observable ? this.pagination : [this.pagination],
      this.overrides instanceof Observable ? this.overrides : [this.overrides],
    ])
      .pipe(take(1), takeUntil(this.destroy$))
      .subscribe(([chartName, pagination, overrides]) => {
        if (advanced) {
          this.bottomSheet.open(ExportEditComponent, {
            data: {
              chart_name: chartName,
              export_config: overrides,
            },
          });
        } else {
          this.bottomSheet.open(ChartExportComponent, {
            data: {
              chartName,
              pagination,
              overrides,
            } as ChartExportBottomSheetInjectionData,
          });
        }
      });
  }
}
