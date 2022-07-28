import {
  Component,
  Input,
  OnDestroy,
  Output,
  EventEmitter,
  ChangeDetectorRef,
  Inject,
  ChangeDetectionStrategy,
  ViewChild,
  ElementRef,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { ReplaySubject, Subject, Observable, combineLatest, of } from 'rxjs';
import {
  switchMap,
  tap,
  map,
  takeUntil,
  filter,
  startWith,
  take,
  shareReplay,
  catchError,
} from 'rxjs/operators';
import { Loadable } from 'src/app/models/loading';
import { faChevronDown, faEdit, faRedo } from '@fortawesome/free-solid-svg-icons';
import { parseMetadata, ChartFormatPrefix, ChartMetadata } from 'src/app/models/chart';
import { loadingTap, pagniationTap } from 'src/app/map-with-loading';
import { PaginationResult } from 'src/app/models/api-results';
import { ChartConfig, FilterSystem, Pagination } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import {
  ChartExportComponent,
  ChartExportBottomSheetInjectionData,
} from '../chart-export/chart-export.component';
import { DropdownComponent } from '../dropdown/dropdown.component';
import { ExportEditComponent } from '../export-edit/export-edit.component';
import { groupByArray } from 'src/app/models/group-by-array';

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartComponent implements OnChanges, OnDestroy {
  faChevronDown = faChevronDown;
  faEdit = faEdit;
  faRedo = faRedo;

  private _chart: anychart.core.Chart;

  private readonly destroy$ = new Subject<void>();

  // Step 1. Flow starts here, on chart name changes
  private readonly chartNameChanges$ = new ReplaySubject<string>(1);

  // Step 2. On name change, we switch and grab the chart config for that chart
  public readonly chartConfig$ = this.chartNameChanges$.pipe(
    filter((chartName) => !!chartName),
    switchMap((chartName) =>
      this.filterSystem.getChartConfig(chartName).pipe(
        map((config) => {
          if (!config) {
            // tslint:disable-next-line: no-string-throw
            throw `Failed to get config for chart '${chartName}'`;
          }

          return { chartName, metadata: parseMetadata(config.chart_config) };
        }),
        takeUntil(this.destroy$)
      )
    ),
    takeUntil(this.destroy$),
    shareReplay(1)
  );

  // Step 3a. map into a chart title to display (if any)
  public readonly chartTitle$ = this.chartConfig$.pipe(
    map(({ metadata }) => {
      return (
        this.title ||
        (metadata &&
          (this.filterSystem.aliasOf[metadata['display.title']] || metadata['display.title']))
      );
    })
  );

  public readonly gridTemplateRows$ = this.chartTitle$.pipe(
    map((title) => (title ? 'auto 1fr' : '1fr'))
  );

  // Step 3b. Map into chart data and set table or generate chart
  public readonly chartData$: Observable<Loadable<unknown[]>> = this.chartConfig$.pipe(
    switchMap(({ chartName, metadata }) => {
      if (!this.pagination && (metadata['pagination.page'] || metadata['pagination.pageSize'])) {
        this.pagination = {} as Pagination;

        if (metadata['pagination.pageSize']) {
          this.pagination.pageSize = +metadata['pagination.pageSize'];
        }

        if (metadata['pagination.page']) {
          this.pagination.page = +metadata['pagination.page'];
        }
      }

      return this.filterSystem
        .getChart<unknown>(
          chartName,
          this.pagination instanceof Observable
            ? this.pagination?.pipe(tap(() => this.cd.markForCheck()))
            : this.pagination,
          this.overrides instanceof Observable
            ? this.overrides?.pipe(tap(() => this.cd.markForCheck()))
            : this.overrides
        )
        .pipe(
          pagniationTap((pagination) => this.paginationData.emit(pagination)),
          loadingTap((data) => {
            // if the chart is a table, then tap out here.
            // Another component handles table rendering, pass off to that one.
            if (metadata.type === 'table') {
              return;
            }

            // Otherwise create and render a chart based on the type
            this._chart?.dispose();
            this._chart = this.createChart(metadata, data);
          }),
          takeUntil(this.destroy$)
        );
    }),
    startWith({ loading: true }),
    catchError((error) => of({ loading: false, error })),
    takeUntil(this.destroy$),
    shareReplay(1)
  );

  @Input()
  public title: string;

  @Input()
  public chartName: string;

  @Input()
  public showShadow = true;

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

  @ViewChild('chartContainer')
  public chartContianer: ElementRef<HTMLDivElement>;

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private readonly bottomSheet: MatBottomSheet,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.chartName?.currentValue) {
      // Step 0. Name change injected into observable.
      this.chartNameChanges$.next(changes.chartName.currentValue);
    }
  }

  ngOnDestroy(): void {
    this._chart?.dispose();
    this.chartNameChanges$.complete();
    this.destroy$.next();
    this.destroy$.complete();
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
      this.chartNameChanges$,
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

  private createChart(metadata: ChartMetadata, data: unknown[]): anychart.core.Chart {
    let chart: anychart.core.Chart;

    // create the chart itself
    if (metadata.type === 'sankey') {
      chart = this.createSankeyChart(data);
    } else if (metadata.type === 'map') {
      chart = this.createMapChart(metadata, data);
    } else {
      const [seriesKey, xKey, valueKey] = Object.keys(data[0]);

      // multi-series charts detected as there are 3 columns inputs, only cartesian types are supported
      if (valueKey) {
        chart = anychart.cartesian();

        if (typeof chart[metadata.type] !== 'function') {
          // tslint:disable-next-line: no-string-throw
          throw `Chart type '${metadata.type}' doesn't exist or is not yet supported for grouped charts.`;
        }

        groupByArray(data, seriesKey).forEach((group) => {
          const set: any = anychart.data.set(group.values).mapAs({ x: xKey, value: valueKey });

          const series: anychart.core.SeriesBase = chart[metadata.type](set);

          if (metadata.type === 'bar' || metadata.type === 'column') {
            series.listen('dblclick', (e: any) => {
              this.filterSystem.setFilter(seriesKey, data[e.pointIndex][seriesKey], true);
              this.filterSystem.setFilter(xKey, data[e.pointIndex][xKey], true);
              this.filterSystem.updateFilters();
            });
          }

          series.name(group.key).meta('group', group.key);
        });

        (chart as anychart.charts.Cartesian).legend(true).listen('legendItemDblclick', (e: any) => {
          this.filterSystem.setFilter(
            seriesKey,
            (chart as anychart.charts.Cartesian).getSeriesAt(e.itemIndex).meta('group'),
            true
          );

          this.filterSystem.updateFilters();
        });
      }
      // non-multi-series
      else {
        if (typeof anychart[metadata.type] !== 'function') {
          // tslint:disable-next-line: no-string-throw
          throw `Chart type '${metadata.type}' doesn't exist or is not yet supported.`;
        }

        const [x, value] = Object.keys(data[0]);
        const set: any = anychart.data.set(data).mapAs({ x, value });

        chart = anychart[metadata.type](set);

        chart.listen('dblclick', (e: any) => {
          this.filterSystem.setFilter(seriesKey, data[e.pointIndex][seriesKey], true);
          this.filterSystem.updateFilters();
        });
      }

      // tslint:disable: no-string-literal
      if (typeof chart['interactivity'] === 'function') {
        chart['interactivity']({ selectionMode: 'none' });
      }

      if (typeof chart['xAxis'] === 'function') {
        chart['xAxis']().title(
          this.filterSystem.aliasOf[valueKey ? xKey : seriesKey] || (valueKey ? xKey : seriesKey)
        );
      }

      if (typeof chart['yAxis'] === 'function') {
        chart['yAxis']().title(this.filterSystem.aliasOf[valueKey || xKey] || valueKey || xKey);
      }
      // tslint:enable: no-string-literal
    }

    chart.credits().enabled(false);

    // This will recurse into the anychart chart api and call the requested function
    // with the data supplied.
    // e.g. `format.chart.legend.itemsLayout=horizontal-expandable`
    // will call this.chart.legend().itemsLayout('horizontal-expandable')
    Object.keys(metadata)
      .filter((x) => x.startsWith('format.chart'))
      .forEach((key) => {
        let currentObj: unknown = chart;

        key
          .substring(`${ChartFormatPrefix}.`.length)
          .split('.')
          .forEach((methodName, index, methodNames) => {
            if (currentObj && typeof currentObj[methodName] === 'function') {
              // if we are at the last method name in the chain
              // call the method with the requested value
              if (index === methodNames.length - 1) {
                // first try numbers (most common)
                const num = +metadata[key];
                if (!isNaN(num)) {
                  currentObj = currentObj[methodName](num);
                } else {
                  try {
                    // json payloads
                    currentObj = currentObj[methodName](JSON.parse(metadata[key]));
                  } catch (error) {
                    // aliasable strings or other strings
                    currentObj = currentObj[methodName](
                      this.filterSystem.aliasOf[metadata[key]] || metadata[key]
                    );
                  }
                }
              } else {
                currentObj = currentObj[methodName]();
              }
            }
          });
      });

    chart.container(this.chartContianer.nativeElement).draw();

    return chart;
  }

  private createSankeyChart(data: unknown[]): anychart.charts.Sankey {
    const [from, to, value] = Object.keys(data[0]);

    const chart = anychart
      .sankey()
      .data(data.map((d) => ({ from: d[from], to: d[to], value: d[value] })))
      // Set flow's normal and hovered fill
      .node({
        normal: {
          // tslint:disable-next-line: typedef
          fill() {
            return {
              keys: [
                anychart.color.lighten(this.sourceColor, 0.3),
                '.1 ' + anychart.color.lighten(this.sourceColor, 0.3),
                '.1 #FFFFFF',
              ],
              angle: -90,
            };
          },
          stroke: '#bbb',
        },
        hovered: {
          // tslint:disable-next-line: typedef
          fill() {
            return {
              keys: [
                anychart.color.darken(this.sourceColor, 0.3),
                '.1 ' + anychart.color.darken(this.sourceColor, 0.3),
                '.1 #FFFFFF',
              ],
              angle: -90,
            };
          },
          stroke: '#666',
        },
      });

    chart.listen('dblClick', (e: any) => {
      const keys = Object.keys(data[0]);

      if (e.domTarget.tag && e.domTarget.tag.element) {
        const el = e.domTarget.tag.element;
        const type = el.type ? 'flow' : 'node';

        if (type === 'node') {
          const level = el.level;
          const name = el.name;

          if (this.filterSystem.filters.some((x) => x.dictionary.data_field === keys[level])) {
            this.filterSystem.setFilter(keys[level], (name as string).trim());
            this.filterSystem.updateFilters();
          }
        }

        if (type === 'flow') {
          Object.values<any>(el)
            .filter((x) => typeof x === 'object' && !!(x as any).name)
            .forEach((elementFound, index) => {
              if (this.filterSystem.filters.some((x) => x.dictionary.data_field === keys[index])) {
                this.filterSystem.setFilter(keys[index], (elementFound.name as string).trim());
                this.filterSystem.updateFilters();
              }
            });
        }
      }
    });

    return chart;
  }

  private createMapChart(metadata: ChartMetadata, data: unknown[]): anychart.charts.Map {
    const mapChart = anychart
      .map()
      .geoData(metadata['map.geoData'])
      .geoIdField(metadata['map.geoIdField']);

    const [point, value] = Object.keys(data[0]);
    const set: any = anychart.data.set(data).mapAs({ id: point, value });

    mapChart.listen('pointDblCLick', (e: any) => {
      this.filterSystem.setFilter(point, data[e.pointIndex][point], true);
      this.filterSystem.updateFilters();
    });

    const series = mapChart.choropleth(set);

    if (metadata['map.colorScale']) {
      series.colorScale(anychart.scales.linearColor(JSON.parse(metadata['map.colorScale'])));
    }

    return mapChart;
  }
}
