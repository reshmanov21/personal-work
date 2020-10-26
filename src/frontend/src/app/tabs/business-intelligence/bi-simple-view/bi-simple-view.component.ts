import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  Inject,
} from '@angular/core';
import { Subject } from 'rxjs';
import { loadingTap, loadingIfTap } from 'src/app/map-with-loading';
import { takeUntil, tap } from 'rxjs/operators';
import { groupByArray } from 'src/app/models/group-by-array';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { DataPoint, DataGraph } from 'src/app/models/data-point';
import { AxisDomain } from 'd3';
import { ChartConfig, FilterSystem } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';

@Component({
  selector: 'app-bi-simple-view',
  templateUrl: './bi-simple-view.component.html',
  styleUrls: ['./bi-simple-view.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class BiSimpleViewComponent implements OnInit, OnDestroy {
  public dimensions = [
    'call_recording_date',
    'call_recording_hour',
    'call_day_of_week',
    'call_recording_duration_secs',
    'call_agent_id',
    'agent_name',
    'call_market',
    'call_group',
    'call_queue',
    'call_site',
    'call_supervisor',
    'call_direction',
    'call_releasing_party_name',
    'transfer_count',
    'transfer_sequence',
    'customer_state',
    'customer_region',
    'business_line',
    'speed_available',
    'rcc_required_count',
    'rcc_present_count',
    'rcc_hit_count',
    'rcc_miss_count',
    'interaction_type',
    'from_queue',
    'to_queue',
    'sentiment_per_min',
  ];

  public secondDimensions = [
    'call_recording_hour',
    'call_day_of_week',
    'agent_name',
    'call_market',
    'call_group',
    'call_queue',
    'call_site',
    'call_direction',
    'call_releasing_party_name',
    'customer_state',
    'customer_region',
    'business_line',
    'speed_available',
    'rcc_required_count',
    'rcc_present_count',
    'rcc_hit_count',
    'rcc_miss_count',
    'interaction_type',
    'from_queue',
    'to_queue',
  ];

  private readonly destroy$ = new Subject<void>();
  private overrideUpdates$ = new Subject<ChartConfig>();

  private _selectedDimension = 'call_recording_date';
  private _selectedSecondDimension: string;
  private _orderOn = 'interaction_count';

  private _rollingAverage = 5;

  public get rollingAverage(): number {
    return this._rollingAverage;
  }

  public set rollingAverage(v: number) {
    this._rollingAverage = Math.min(100, Math.max(0, v));
    // this.updateCharts();
  }

  public get showAxis(): boolean {
    return this._showAxis;
  }

  public set showAxis(v: boolean) {
    this._showAxis = v;
  }

  private _fillBlanks = true;
  public get fillBlanks(): boolean {
    return this._fillBlanks;
  }
  public set fillBlanks(v: boolean) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { fill: v },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  public get relativeY(): boolean {
    return this._relativeY;
  }

  public set relativeY(v: boolean) {
    this._relativeY = v;
    // this.updateCharts();
    // this.router.navigate([], {
    //   relativeTo: this.route,
    //   queryParams: { relative: v },
    //   queryParamsHandling: 'merge',
    //   replaceUrl: true,
    // });
  }

  public get selectedDimension(): string {
    return this._selectedDimension;
  }

  public set selectedDimension(v: string) {
    // this._selectedDimension = v;
    this._orderOn = this._orderOn === 'interaction_count' ? 'interaction_count' : v;

    // this.run();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { d1: v },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  public get selectedSecondDimension(): string {
    return this._selectedSecondDimension;
  }

  public set selectedSecondDimension(v: string) {
    if (!v) {
      this.displayMode = 'bars';
    }
    // this._selectedSecondDimension = v;
    // this._orderOn = 'interaction_count';
    // this.run();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { d2: v },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  public get orderOn(): string {
    return this._orderOn;
  }

  public set orderOn(v: string) {
    this._orderOn = v;
    // this.run();
    // this.router.navigate([], {
    //   relativeTo: this.route,
    //   queryParams: { order: v },
    //   queryParamsHandling: 'merge',
    //   replaceUrl: true,
    // });

    // this.updateCharts();
  }

  private _relativeY = true;
  private _showAxis = true;
  public globalMaximum: number | undefined;
  public charts: DataGraph<AxisDomain>[] = [];
  public loading = true;
  public error: string | unknown;
  public warn: string | unknown;

  public displayMode = 'bars';

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        tap((params) => {
          // const order = params.get('order');
          const d1 = params.get('d1');
          const d2 = params.get('d2');

          // this._orderOn = this.dimensions.find((x) => x === order) ?? 'interaction_count';
          this._selectedDimension = this.dimensions.find((x) => x === d1) ?? this.dimensions[0];
          this._selectedSecondDimension = this.dimensions.find((x) => x === d2);
          // this._relativeY = !params.get('relative') || params.get('relative') === 'true';
          this._showAxis = !params.get('axis') || params.get('axis') === 'true';
          this._fillBlanks = !params.get('fill') || params.get('fill') === 'true';
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.run());

    this.filterSystem
      .getChart<{ row_id: number; interaction_count: number; [key: string]: unknown }>(
        'dynamic_bi',
        undefined,
        this.overrideUpdates$
      )
      .pipe(
        loadingTap(() => {
          // this.charts.forEach((x) => x.dispose());
          this.charts = [];
        }),
        loadingTap((data) => {
          this.globalMaximum = Math.max(
            ...data.filter((row) => row[this._selectedDimension]).map((x) => x.interaction_count)
          );

          if (this._selectedSecondDimension) {
            const xValues = data
              .filter((row) => row[this._selectedDimension])
              .map((row) =>
                this._selectedDimension === 'call_recording_date'
                  ? new Date(row[this._selectedDimension] as string).getDate()
                  : (row[this._selectedDimension] as string | number)
              );

            const unique = xValues.filter((value, index, self) => self.indexOf(value) === index);

            let groupedData = groupByArray(data, this._selectedSecondDimension);

            groupedData = groupedData.sort((a, b) => {
              if (typeof a.key === 'string') {
                return a.key.localeCompare(b.key as string);
              } else {
                return a.key - ((b.key as unknown) as number);
              }
            });

            groupedData.forEach((group) => {
              const result: DataPoint<AxisDomain>[] = group.values
                .filter((row) => row[this._selectedDimension])
                .map((row) => ({
                  x:
                    this._selectedDimension === 'call_recording_date'
                      ? new Date(row[this._selectedDimension] as string).getDate()
                      : (row[this._selectedDimension] as string | number),
                  value: row.interaction_count,
                }));

              if (this.fillBlanks) {
                result.unshift(
                  ...unique
                    .filter((uniqueRow) => !result.some((dataRow) => dataRow.x === uniqueRow))
                    .map((row) => {
                      return {
                        x: row,
                        value: 0,
                      };
                    })
                );
              }

              this.charts.push({ key: group.key ?? 'Other', data: result });
            });
          } else {
            const result: DataPoint<AxisDomain>[] = data
              .filter((x) => x[this._selectedDimension])
              .map((row) => ({
                x:
                  this._selectedDimension === 'call_recording_date'
                    ? new Date(row[this._selectedDimension] as string)
                    : (row[this._selectedDimension] as string | number),
                value: row.interaction_count,
              }));

            this.charts.push({ key: this._selectedDimension.replace(/_/g, ' '), data: result });
          }
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.loading = result.loading;
        this.error = result.error;
        this.warn = result.warn;
      });

    this.run();
  }

  ngOnDestroy(): void {
    this.overrideUpdates$.complete();

    this.destroy$.next();
    this.destroy$.complete();
  }

  public run(): void {
    if (!this._selectedDimension) {
      return;
    }

    const dimensions = [this._selectedDimension];

    if (this._selectedSecondDimension) {
      dimensions.push(this._selectedSecondDimension);
    }

    this.overrideUpdates$.next({
      chart_config: [
        {
          config_item: 'attribute_list',
          config_value: ['call_recording_id', ...dimensions],
        },
        {
          config_item: 'dimension_list',
          config_value: dimensions,
        },
        {
          config_item: 'function_list',
          config_value: ['count(call_recording_id) as interaction_count'],
        },
        {
          config_item: 'sort_order',
          config_value: [this.orderOn],
        },
      ]
    });
  }
}
