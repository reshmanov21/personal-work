import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { KpiChartComponent } from 'src/app/charts/kpi-chart/kpi-chart.component';
import { CommonChartDataPoint, Designer, parseMetadata } from 'src/app/models/chart';
import { ChartConfig, ChartService, Overrides } from 'src/app/services/chart.service';
import { Subject, ReplaySubject, of, Observable } from 'rxjs';
import { takeUntil, switchMap, tap, map, filter, take } from 'rxjs/operators';
import { FormGroup, FormControl } from '@angular/forms';
import { DataDictionaryService, DictionaryItem } from 'src/app/services/data-dictionary.service';

interface Aggregation {
  format: string;
  name: string;
}

@Component({
  selector: 'app-kpi-designer',
  templateUrl: './kpi-designer.component.html',
  styles: [],
})
export class KpiDesignerComponent implements OnInit, OnDestroy, Designer {
  IconStyles = KpiChartComponent.IconStyles;

  private destroy$ = new Subject<void>();

  private chart$ = new ReplaySubject<KpiChartComponent>(1);
  public config$ = new ReplaySubject<ChartConfig>(1);

  public readonly aggregations: Aggregation[] = [
    { format: 'count(id)', name: 'Sum' },
    { format: 'count(%)', name: 'Top' },
    { format: 'avg(id)', name: 'Average' },
    { format: 'count(id)', name: 'Min' },
    { format: 'count(id)', name: 'Max' },
  ];

  public columns: DictionaryItem[];

  @ViewChild(KpiChartComponent)
  set chart(v: KpiChartComponent) {
    if (!v) {
      return;
    }

    this.chart$.next(v);
  }

  public form = new FormGroup({
    aggregation: new FormControl(this.aggregations[0]),
    column: new FormControl(),
    id: new FormControl(),
    iconStyle: new FormControl(KpiChartComponent.IconStyles[0]),
  });

  constructor(private chartService: ChartService, private dictionary: DataDictionaryService) {
    this.columns = dictionary.dictionary;

    this.form.valueChanges
      .pipe(
        switchMap((value) =>
          this.config$.pipe(
            take(1),
            map((config) => {
              const filtered = config.chart_config.filter((x) => x.config_item !== 'chart_type');

              filtered.push(
                {
                  config_item: 'chart_type',
                  config_value: `${KpiChartComponent.IconStyleMetadataKey}=${value.iconStyle.id}`,
                },
                {
                  config_item: 'chart_type',
                  config_value: `${KpiChartComponent.IconStyleMetadataKey}`,
                }
              );

              this.config$.next({ chart_config: filtered });
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnInit(): void {
    this.config$
      .pipe(
        switchMap((config) =>
          this.chart$.pipe(
            take(1),
            tap((c) => c.updateMetadata(parseMetadata(config.chart_config)))
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe();

    this.chartService
      .getChart<CommonChartDataPoint>(
        'dynamic_bi',
        undefined,
        this.config$.asObservable() as Observable<Overrides>
      )
      .pipe(
        switchMap((data) => {
          if (!data.data) {
            return of(data);
          }

          return this.chart$.pipe(
            take(1),
            tap((c) => c.updateData(data.data))
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public updateChartExample(config: ChartConfig): void {
    const meta = parseMetadata(config.chart_config);
    const style = meta[KpiChartComponent.IconStyleMetadataKey];

    this.form.patchValue(
      { iconStyle: KpiChartComponent.IconStyles.find((x) => style === x.id) },
      { emitEvent: false }
    );

    this.config$.next(config as Overrides);
  }
}
