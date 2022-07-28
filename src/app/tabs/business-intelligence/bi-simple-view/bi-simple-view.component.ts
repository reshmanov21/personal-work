import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { Subject } from 'rxjs';
import { loadingTap } from 'src/app/map-with-loading';
import { filter, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { groupByArray } from 'src/app/models/group-by-array';
import { DataPoint, DataGraph } from 'src/app/models/data-point';
import { AxisDomain } from 'd3';
import { ChartConfig } from 'src/app/models/filters-system';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import { FormControl, FormGroup } from '@angular/forms';
import { KnownChartData } from 'src/app/models/interaction';

@Component({
  selector: 'app-bi-simple-view',
  templateUrl: './bi-simple-view.component.html',
  styleUrls: ['./bi-simple-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BiSimpleViewComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private overrideUpdates$ = new Subject<ChartConfig>();

  public form = new FormGroup({
    dimension: new FormControl(''),
    secondDimension: new FormControl(''),
    orderOn: new FormControl('interaction_count'),
    showAxis: new FormControl(true),
    fillBlanks: new FormControl(true),
    seperateYScale: new FormControl(true),
  });

  public globalMaximum: number | undefined;
  public charts: DataGraph<AxisDomain>[] = [];
  public loading = true;
  public error: string | unknown;
  public warn: string | unknown;

  public displayMode = 'bars';

  public dimensions = this.filterSystem.dictionary
    .filter((x) => !x.hidden && x.data_field !== 'call_recording_id')
    .sort((a, b) => a.data_field_alias.localeCompare(b.data_field_alias));

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.form.valueChanges
      .pipe(
        filter((values) => !!values.dimension),
        map((values) => {
          this.charts = [];

          if (values.orderOn !== 'interaction_count' && values.orderOn !== values.dimension) {
            values.orderOn = values.dimension;
            this.form.patchValue({ orderOn: values.dimension }, { emitEvent: false });
          }

          const dimensions = [values.dimension];

          if (values.secondDimension) {
            dimensions.push(values.secondDimension);
          }

          return {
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
                config_value: [values.orderOn],
              },
            ],
          } as ChartConfig;
        }),
        switchMap((overrides) =>
          this.filterSystem.getChart<KnownChartData & { interaction_count: number }>(
            'dynamic_bi',
            undefined,
            overrides
          )
        ),
        loadingTap(() => {
          this.charts = [];
        }),
        loadingTap((data) => {
          const dimension = this.form.value.dimension;
          const secondDimension = this.form.value.secondDimension;

          this.globalMaximum = Math.max(
            ...data.filter((row) => row[dimension]).map((x) => x.interaction_count)
          );

          if (secondDimension) {
            const xValues = data.filter((row) => row[dimension]).map((row) => row[dimension]);

            const unique = xValues.filter((value, index, self) => self.indexOf(value) === index);

            let groupedData = groupByArray(data, secondDimension);

            groupedData = groupedData.sort((a, b) => {
              if (typeof a.key === 'string') {
                return a.key.localeCompare(b.key as string);
              } else {
                return a.key - ((b.key as unknown) as number);
              }
            });

            groupedData.forEach((group) => {
              const result: DataPoint<AxisDomain>[] = group.values
                .filter((row) => row[dimension])
                .map((row) => ({
                  x: row[dimension],
                  value: row.interaction_count,
                }));

              if (this.form.value.fillBlanks) {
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
              .filter((x) => x[dimension])
              .map((row) => ({
                x: row[dimension],
                value: row.interaction_count,
              }));

            this.charts.push({ key: this.filterSystem.aliasOf[dimension], data: result });
          }
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.loading = result.loading;
        this.error = result.error;
        this.warn = result.warn;
        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.overrideUpdates$.complete();

    this.destroy$.next();
    this.destroy$.complete();
  }

  public setOrder(orderOn: string): void {
    if (this.form.value.orderOn === orderOn) {
      return;
    }

    this.form.patchValue({ orderOn });
  }
}
