import { Component, OnInit, ViewChild, ElementRef, EventEmitter, OnDestroy } from '@angular/core';
import { FormGroup, FormArray, FormControl } from '@angular/forms';
import { Subject, Observable, zip, combineLatest } from 'rxjs';
import { debounceTime, filter, takeUntil, tap, map, startWith, switchMap } from 'rxjs/operators';
import { ChartService, PageNumbers, Overrides, ChartConfig } from 'src/app/services/chart.service';
import { loadingIfTap, loadingTap, filterLoading } from 'src/app/map-with-loading';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { groupByArray } from 'src/app/models/group-by-array';

import { ApiResult } from 'src/app/models/api-results';
import { Loadable } from 'src/app/models/loading';

import { isValid, compareAsc, compareDesc } from 'date-fns';

interface BiHistory {
  when: string;
  value: any;
  star: boolean;
}

@Component({
  selector: 'app-bi-advanced-view',
  templateUrl: './bi-advanced-view.component.html',
  styles: [],
})
export class BiAdvancedViewComponent implements OnInit, OnDestroy {
  faTimes = faTimes;

  private destroy$ = new Subject<void>();
  private chart: anychart.core.Chart;

  private _x: string;
  private _y: string;
  private _group: string;
  private _chartType = 'none';
  private _stackMode = 'none';
  private _showLegend = false;
  private _xAxis = false;
  private _yAxis = false;
  private _legendLayout = 'horizontal';
  private _legendPosition = 'top';
  private _legendAlignment = 'center';
  private _sortOn: string;
  private _sortAscending = true;

  private pageUpdates$ = new Subject<PageNumbers>();
  private overrideUpdates$ = new Subject<Overrides>();
  private calcQueue = new EventEmitter();

  public chartConfigLoadUpdates$ = new Subject<string>();

  @ViewChild('chart')
  public chartElement: ElementRef<HTMLElement>;

  public form: FormGroup;

  public dimensions: FormArray;
  public attributes: FormArray;
  public functions: FormArray;
  public sortOrders: FormArray;
  public clearFilters: FormArray;
  public substituteFilters: FormArray;

  public importError = '';
  public pastetext = '';
  public history: BiHistory[] = [];

  public data$: Observable<ApiResult<unknown[]>>;

  public autoHistory = true;
  public autoDraw = true;

  public keys: string[] = [];

  public chartTypes = ['none', 'bar', 'column', 'line', 'treemap'];
  public stackModes = ['none', 'value', 'percent'];

  public legendLayouts = ['horizontal', 'vertical', 'horizontal-expandable', 'vertical-expandable'];

  public legendPositions = ['top', 'bottom', 'right', 'left'];
  public legendAlignments = ['center', 'top', 'bottom', 'right', 'left'];

  public savedCharts$: Observable<Loadable<string[]>>;

  public get xAxis(): boolean {
    return this._xAxis;
  }

  public set xAxis(v: boolean) {
    this._xAxis = v;
    this.calcCharts();
  }

  public get yAxis(): boolean {
    return this._yAxis;
  }

  public set yAxis(v: boolean) {
    this._yAxis = v;
    this.calcCharts();
  }

  public get sortOn(): string {
    return this._sortOn;
  }

  public set sortOn(v: string) {
    this._sortOn = v;
    this.calcCharts();
  }

  public get sortAscending(): boolean {
    return this._sortAscending;
  }

  public set sortAscending(v: boolean) {
    this._sortAscending = v;
    this.calcCharts();
  }

  public get showLegend(): boolean {
    return this._showLegend;
  }

  public set showLegend(v: boolean) {
    this._showLegend = v;
    this.calcCharts();
  }

  public get legendLayout(): string {
    return this._legendLayout;
  }

  public set legendLayout(v: string) {
    this._legendLayout = v;
    this.calcCharts();
  }

  public get legendPosition(): string {
    return this._legendPosition;
  }

  public set legendPosition(v: string) {
    this._legendPosition = v;
    this.calcCharts();
  }

  public get legendAlignment(): string {
    return this._legendAlignment;
  }

  public set legendAlignment(v: string) {
    this._legendAlignment = v;
    this.calcCharts();
  }

  public get x(): string {
    return this._x;
  }

  public set x(v: string) {
    this._x = v;
    this.calcCharts();
  }

  public get y(): string {
    return this._y;
  }

  public set y(v: string) {
    this._y = v;
    this.calcCharts();
  }

  public get group(): string {
    return this._group;
  }

  public set group(v: string) {
    this._group = v;
    this.calcCharts();
  }

  public get chartType(): string {
    return this._chartType;
  }

  public set chartType(v: string) {
    this._chartType = v;

    if (v === 'treemap') {
      this._group = undefined;
      this._stackMode = 'none';
    }

    this.calcCharts();
  }

  public get stackMode(): string {
    return this._stackMode;
  }

  public set stackMode(v: string) {
    this._stackMode = v;
    this.calcCharts();
  }

  public get canSetStack(): boolean {
    return this._chartType !== 'treemap' && this._group !== undefined;
  }

  public get canSetGroup(): boolean {
    return this._chartType !== 'treemap';
  }

  public get chartInStableState(): boolean {
    return !!this.chart;
  }

  public get saveChart(): () => Promise<void> {
    return () => {
      const chartName = this.form.get('chartName').value;
      const values = this.form.value;

      return this.chartService.saveChartConfig(chartName, {
        chart_config: [
          {
            config_item: 'chart_name',
            config_value: chartName,
          },
          {
            config_item: 'attribute_list',
            config_value: values.attributes,
          },
          { config_item: 'dimension_list', config_value: values.dimensions },
          { config_item: 'function_list', config_value: values.functions },
          { config_item: 'sort_order', config_value: values.sortOrders },
        ],
      });
    };
  }

  constructor(private chartService: ChartService) {}

  ngOnInit(): void {
    try {
      this.history = (JSON.parse(localStorage.getItem('bi_values')) as BiHistory[]).sort((a, b) =>
        compareAsc(new Date(b.when), new Date(a.when))
      );
    } catch (error) {
      this.importError = `Failed to load history: ${
        (error as Error).message
      } (clear history to reset)`;
    }

    this.form = new FormGroup({
      chartName: new FormControl(),
      dimensions: new FormArray(
        this.history[0]?.value.dimensions?.map((x: string) => new FormControl(x)) || []
      ),
      attributes: new FormArray(
        this.history[0]?.value.attributes?.map((x: string) => new FormControl(x)) || []
      ),
      functions: new FormArray(
        this.history[0]?.value.functions?.map((x: string) => new FormControl(x)) || []
      ),
      sortOrders: new FormArray(
        this.history[0]?.value.sortOrders?.map((x: string) => new FormControl(x)) || []
      ),
      clearFilters: new FormArray(
        this.history[0]?.value.clearFilters?.map((x: string) => new FormControl(x)) || []
      ),
      substituteFilters: new FormArray(
        this.history[0]?.value.substituteFilters?.map((x: string) => new FormControl(x)) || []
      ),
      page: new FormControl(this.history[0]?.value.page || 0),
      pageSize: new FormControl(this.history[0]?.value.pageSize || 0),
    });

    this.dimensions = this.form.get('dimensions') as FormArray;
    this.attributes = this.form.get('attributes') as FormArray;
    this.functions = this.form.get('functions') as FormArray;
    this.sortOrders = this.form.get('sortOrders') as FormArray;
    this.clearFilters = this.form.get('clearFilters') as FormArray;
    this.substituteFilters = this.form.get('substituteFilters') as FormArray;

    this.form.valueChanges
      .pipe(
        startWith(''),
        debounceTime(2000),
        filter((_) => this.autoHistory),
        takeUntil(this.destroy$)
      )
      .subscribe((_) => {
        this.run();
      });

    this.data$ = this.chartService
      .getChart<unknown>('dynamic_bi', this.pageUpdates$, this.overrideUpdates$)
      .pipe(
        loadingTap((data) => {
          this.keys = Object.keys(data[0]);

          if (this.keys.length > 2) {
            if (this.keys.indexOf(this._x) === -1) {
              this._x = this.keys[1];
            }

            if (this.keys.indexOf(this._y) === -1) {
              this._y = this.keys[2];
            }
          }
        })
      );

    combineLatest([this.data$, this.calcQueue.pipe(debounceTime(100), startWith())])
      .pipe(
        tap((x) => console.log('drawing chart', x)),
        map(([data, _]) => data),
        loadingTap((data) => {
          if (this.chart) {
            this.chart.dispose();
          }

          if (!this._chartType || this._chartType === 'none') {
            return;
          }

          if (this._chartType === 'bar') {
            this.chart = anychart.bar();
          } else if (this._chartType === 'column') {
            this.chart = anychart.column();
          } else if (this._chartType === 'line') {
            this.chart = anychart.line();
          } else if (this._chartType === 'treemap') {
            this.chart = anychart.treeMap();
          }

          this.chart.container(this.chartElement.nativeElement).credits().enabled(false);

          if (this.group) {
            groupByArray(data, this.group)
              .filter((x) => !!x.key)
              .map((x) => ({
                name: x.key,
                data: anychart.data.set(
                  x.values
                    .sort((a, b) => {
                      const aval = a[this._sortOn];
                      const bval = b[this._sortOn];

                      if (!aval || !bval) {
                        return 0;
                      }

                      const anum = Number.parseFloat(aval);
                      const bnum = Number.parseFloat(bval);

                      const adate = new Date(aval);
                      const bdate = new Date(bval);

                      if (isValid(adate) && isValid(bdate)) {
                        return this._sortAscending
                          ? compareAsc(bdate, adate)
                          : compareDesc(bdate, adate);
                      } else if (!Number.isNaN(anum) && !Number.isNaN(bnum)) {
                        return this._sortAscending ? anum - bnum : bnum - anum;
                      } else if (typeof aval === 'string' && typeof bval === 'string') {
                        return this._sortAscending
                          ? aval.localeCompare(bval)
                          : bval.localeCompare(aval);
                      }
                    })
                    .map((v) => [v[this._x], v[this._y]])
                ),
              }))
              .forEach((series) => {
                let s: anychart.core.SeriesBase;

                if (this._chartType === 'bar') {
                  s = (this.chart as anychart.charts.Cartesian).bar(series.data);
                } else if (this._chartType === 'column') {
                  s = (this.chart as anychart.charts.Cartesian).column(series.data);
                } else if (this._chartType === 'line') {
                  s = (this.chart as anychart.charts.Cartesian).line(series.data);
                }

                s.name(series.name);
              });

            if (this.stackMode !== 'none') {
              (this.chart as anychart.charts.Cartesian).yScale().stackMode(this.stackMode);
            }
          } else {
            if (this._chartType === 'treemap') {
              const treeData = [
                {
                  name: `${this._x} x ${this._y}`,
                  children: data.map((row) => ({ name: row[this._x], value: row[this._y] })),
                },
              ];

              (this.chart as anychart.charts.TreeMap).data(treeData);
            } else {
              const cartesianData = data.map((row) => [row[this._x], row[this._y]]);
              (this.chart as anychart.charts.Cartesian).data(cartesianData);
            }
          }

          if (this._chartType !== 'treemap') {
            const chart = this.chart as anychart.charts.Cartesian;

            if (this.showLegend) {
              chart
                .legend()
                .itemsLayout(this._legendLayout)
                .position(this._legendPosition)
                .align(this._legendAlignment)
                .enabled(true);
            } else {
              chart.legend(false);
            }

            if (this._xAxis) {
              chart.xAxis().title(this._x);
            }

            if (this._yAxis) {
              chart.yAxis().title(this._y);
            }
          }

          if (this.autoDraw) {
            this.chart.draw();
          }
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();

    this.savedCharts$ = this.chartService.getSavedCharts();

    this.chartConfigLoadUpdates$
      .pipe(
        switchMap((chart) => this.chartService.getChartConfig(chart)),
        takeUntil(this.destroy$)
      )
      .subscribe((config) => {
        this.dimensions.clear();
        this.attributes.clear();
        this.functions.clear();
        this.sortOrders.clear();
        this.clearFilters.clear();
        this.substituteFilters.clear();

        config.chart_config
          .find((x) => x.config_item === 'dimension_list')
          .config_value?.forEach((x: any) => {
            this.dimensions.push(new FormControl(x));
          });

        config.chart_config
          .find((x) => x.config_item === 'attribute_list')
          .config_value?.forEach((x: any) => {
            this.attributes.push(new FormControl(x));
          });

        config.chart_config
          .find((x) => x.config_item === 'function_list')
          .config_value?.forEach((x: any) => {
            this.functions.push(new FormControl(x));
          });

        config.chart_config
          .find((x) => x.config_item === 'sort_order')
          .config_value?.forEach((x: any) => {
            this.sortOrders.push(new FormControl(x));
          });

        config.chart_config
          .find((x) => x.config_item === 'clear_filter')
          .config_value?.forEach((x: any) => {
            this.clearFilters.push(new FormControl(x));
          });

        config.chart_config
          .find((x) => x.config_item === 'substitute_filters')
          .config_value?.forEach((x: any) => {
            this.substituteFilters.push(new FormControl(x));
          });
      });
  }

  ngOnDestroy(): void {
    this.pageUpdates$.complete();
    this.overrideUpdates$.complete();
    this.calcQueue.complete();

    this.chart.dispose();
    this.chart = undefined;

    this.destroy$.next();
    this.destroy$.complete();
  }

  public calcCharts(): void {
    console.log('emmitting');

    this.calcQueue.emit();
  }

  public downloadChart(): void {
    if (this.chart) {
      this.chart.saveAsPng();
    }
  }

  public draw(): void {
    if (this.chart) {
      this.chart.draw();
    }
  }

  public starInHistory(): void {
    this.history.unshift({ when: new Date().toISOString(), value: this.form.value, star: true });
    localStorage.setItem('bi_values', JSON.stringify(this.history));
  }

  public setHisoryFromText(): void {
    this.importError = '';

    if (!this.pastetext) {
      return;
    }

    try {
      const obj = JSON.parse(this.pastetext);

      const item = {
        when: new Date().toISOString(),
        star: false,
        value: obj,
      };

      this.history.unshift(item);
      localStorage.setItem('bi_values', JSON.stringify(this.history));

      this.setFromHistory(item);
    } catch (error) {
      this.importError = (error as Error).message;
    }
  }

  public run(): void {
    const values = this.form.value;
    const latest = { when: new Date().toISOString(), value: values, star: false };

    if (JSON.stringify(latest.value) !== JSON.stringify(this.history[0]?.value)) {
      this.history.unshift(latest);
      localStorage.setItem('bi_values', JSON.stringify(this.history));
    }

    this.pageUpdates$.next({ page: values.page, pageSize: values.pageSize });
    this.overrideUpdates$.next({
      chart_config: [
        {
          config_item: 'attribute_list',
          config_value: values.attributes,
        },
        { config_item: 'dimension_list', config_value: values.dimensions },
        { config_item: 'function_list', config_value: values.functions },
        { config_item: 'sort_order', config_value: values.sortOrders },
        { config_item: 'clear_filter', config_value: values.clearFilters },
        { config_item: 'substitute_filters', config_value: values.substituteFilters },
      ],
      user_filters: [],
    });
  }

  public loadChart(chartName: string): void {
    this.chartConfigLoadUpdates$.next(chartName);
  }

  public setFromHistory(history: BiHistory): void {
    const value = history.value;

    this.form.get('page').setValue(value.page);
    this.form.get('pageSize').setValue(value.pageSize);

    this.dimensions.clear();
    this.attributes.clear();
    this.functions.clear();
    this.sortOrders.clear();
    this.clearFilters.clear();
    this.substituteFilters.clear();

    value.dimensions?.forEach((x: any) => {
      this.dimensions.push(new FormControl(x));
    });

    value.attributes?.forEach((x: any) => {
      this.attributes.push(new FormControl(x));
    });

    value.functions?.forEach((x: any) => {
      this.functions.push(new FormControl(x));
    });

    value.sortOrders?.forEach((x: any) => {
      this.sortOrders.push(new FormControl(x));
    });

    value.clearFilters?.forEach((x: any) => {
      this.clearFilters.push(new FormControl(x));
    });

    value.substituteFilters?.forEach((x: any) => {
      this.substituteFilters.push(new FormControl(x));
    });
  }

  public clearHistory(): void {
    this.history = [];
    localStorage.removeItem('bi_values');
  }

  public removeHistoryItem(item: BiHistory): void {
    const index = this.history.indexOf(item);

    if (index > -1) {
      this.history.splice(index, 1);
      localStorage.setItem('bi_values', JSON.stringify(this.history));
    }
  }

  public addDimension(): void {
    this.dimensions.push(new FormControl(''));
  }

  public removeDimension(index: number): void {
    this.dimensions.removeAt(index);
  }

  public addAttribute(): void {
    this.attributes.push(new FormControl(''));
  }

  public removeAttribute(index: number): void {
    this.attributes.removeAt(index);
  }

  public addFunction(): void {
    this.functions.push(new FormControl(''));
  }

  public removeFunction(index: number): void {
    this.functions.removeAt(index);
  }

  public addSortOrder(): void {
    this.sortOrders.push(new FormControl(''));
  }

  public removeSortOrder(index: number): void {
    this.sortOrders.removeAt(index);
  }

  public addClearFilter(): void {
    this.clearFilters.push(new FormControl(''));
  }

  public removeClearFilter(index: number): void {
    this.clearFilters.removeAt(index);
  }

  public addSubstituteFilters(): void {
    this.substituteFilters.push(new FormControl(''));
  }

  public removeSubstituteFilters(index: number): void {
    this.substituteFilters.removeAt(index);
  }
}
