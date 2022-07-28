import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  OnDestroy,
  ViewChildren,
  QueryList,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Subject, of, combineLatest, EMPTY, zip } from 'rxjs';
import {
  debounceTime,
  takeUntil,
  tap,
  map,
  startWith,
  switchMap,
  catchError,
} from 'rxjs/operators';
import { loadingTap } from 'src/app/map-with-loading';
import { faTimes, faBookmark } from '@fortawesome/free-solid-svg-icons';
import { groupByArray } from 'src/app/models/group-by-array';

import { ApiResult } from 'src/app/models/api-results';
import { faChartBar } from '@fortawesome/free-regular-svg-icons';
import { TagEditorComponent } from 'src/app/components/tag-editor/tag-editor.component';

import Fuse from 'fuse.js';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import { ActivatedRoute } from '@angular/router';
import { ConfigNameValue, DictionaryItem, FilterSystem } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

@Component({
  selector: 'app-bi-advanced-view',
  templateUrl: './bi-advanced-view.component.html',
  styleUrls: ['./bi-advanced-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BiAdvancedViewComponent implements OnInit, OnDestroy {
  faTimes = faTimes;
  faBookmark = faBookmark;
  faChartBar = faChartBar;

  private readonly destroy$ = new Subject<void>();
  private chart: anychart.core.Chart;

  private _data$ = new Subject<ApiResult<unknown[]>>();
  private _sortedData$ = new Subject<unknown[]>();

  public chartConfigLoadUpdates$ = new Subject<string>();
  public chartSaved$ = new Subject<void>();

  public readonly data$ = this._data$.asObservable();

  public readonly chartTypes = [
    'none',
    'bar',
    'column',
    'line',
    'treemap',
    'maps.united_states_of_america',
  ];

  public readonly stackModes = ['none', 'value', 'percent'];

  public readonly legendLayouts = [
    'horizontal',
    'vertical',
    'horizontal-expandable',
    'vertical-expandable',
  ];

  public readonly legendPositions = ['top', 'bottom', 'right', 'left'];
  public readonly legendAlignments = ['center', 'top', 'bottom', 'right', 'left'];

  public form = new FormGroup({
    chartName: new FormControl('', Validators.required),
    dimensions: new FormControl([]),
    attributes: new FormControl([]),
    functions: new FormControl([]),
    sortOrders: new FormControl([]),
    clearFilters: new FormControl([]),
    substituteFilters: new FormControl([]),
    chartType: new FormControl([]),
    bookmark: new FormControl(''),
    page: new FormControl(1),
    pageSize: new FormControl(10),
  });

  public userChartsForm = new FormControl('', { validators: Validators.required });

  public xLabel = 'x';
  public yLabel = 'y';

  public chartForm = new FormGroup({
    x: new FormControl('none'),
    y: new FormControl('none'),
    group: new FormControl('none'),
    stack: new FormControl(this.stackModes[0]),
    type: new FormControl(this.chartTypes[0]),
    legend: new FormControl(false),
    layout: new FormControl(this.legendLayouts[0]),
    position: new FormControl(this.legendPositions[0]),
    alignment: new FormControl(this.legendAlignments[0]),
    xAxisLabel: new FormControl(false),
    yAxisLabel: new FormControl(false),
  });

  public keys: string[] = ['none'];

  @ViewChild('chart')
  public chartElement: ElementRef<HTMLElement>;

  @ViewChildren(TagEditorComponent)
  public set tagEditors(v: QueryList<TagEditorComponent>) {
    v.forEach((tagEditor) => {
      // convencience function to format for the tag editor
      const autoCompleteResult = (x: DictionaryItem) => ({
        name: x.data_field,
        shortDescription: null,
        longDescription: `<div class="pb-1 text-indigo-500">${x.data_format}</div>
        <div>${x.data_field_description}</div>`,
      });

      tagEditor.registerOnInput((value, cursorPosition) => {
        const matchWord = this.matchWord(value, cursorPosition);

        // return all results
        if (!matchWord) {
          return this.filterSystem.dictionary.map(autoCompleteResult);
        }

        // search on results and return relevant ones
        return new Fuse(this.filterSystem.dictionary, {
          tokenize: true,
          threshold: 0.3,
          ignoreLocation: true,
          keys: ['data_field', 'data_field_description'],
        })
          .search(
            (cursorPosition > matchWord?.index + matchWord[0]?.length
              ? ''
              : matchWord[0]?.slice(0, cursorPosition - matchWord?.index)) ?? ''
          )
          .map((x) => autoCompleteResult(x.item));
      });

      tagEditor.registerOnAutoCompleteFill((value, selectedResult, cursorPosition) => {
        const word = this.matchWord(value, cursorPosition);

        // grab from the start of the input until the start of the word, add the result on the end
        // i.e. call_c| ==> call_cti_id
        // where | is the cursor position
        const result = value.slice(0, word?.index) + selectedResult.name;

        // position the cursor at the end of the result
        return {
          resultValue: result + value.slice(cursorPosition),
          cursorPosition: result.length,
        };
      });
    });
  }

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    zip(this.filterSystem.loadBookmarks(), this.filterSystem.loadSavedCharts()).subscribe(() =>
      this.cd.markForCheck()
    );

    this.form.valueChanges
      .pipe(
        tap(() => this._data$.next({ loading: true })),
        debounceTime(1000),
        switchMap(() => {
          const values = this.form.value;

          return this.filterSystem.getChart<unknown>(
            'dynamic_bi',
            { page: values.page, pageSize: values.pageSize },
            {
              chart_config: this.buildChartConfigFromForm(values),
              user_filters: [],
            }
          );
        }),
        tap((data) => this._data$.next(data)),
        loadingTap((data) => {
          this.keys = ['none', ...Object.keys(data[0])];

          // ensure there are values for x and y if so, set them.
          if (this.keys.length > 2) {
            const x = this.chartForm.get('x') as FormControl;
            const y = this.chartForm.get('y') as FormControl;

            if (this.keys.indexOf(x.value) < 1) {
              x.setValue(this.keys[1], { emitEvent: false });
            }

            if (this.keys.indexOf(y.value) < 1) {
              y.setValue(this.keys[2], { emitEvent: false });
            }
          }
        }),
        switchMap((data) => {
          if (data.loading || data.error || data.warn) {
            return of(data);
          }

          return combineLatest([
            this.chartForm.valueChanges.pipe(startWith(this.chartForm.value)),
            this._sortedData$.pipe(startWith(data.data)),
          ]).pipe(
            debounceTime(100),
            tap(([form, sortedData]: [any, unknown[]]) => {
              if (this.chart) {
                this.chart.dispose();
              }

              const chartType = form.type;

              if (chartType === 'none') {
                return;
              }

              if (chartType === 'bar') {
                this.chart = anychart.bar();
              } else if (chartType === 'column') {
                this.chart = anychart.column();
              } else if (chartType === 'line') {
                this.chart = anychart.line();
              } else if (chartType === 'treemap') {
                this.chart = anychart.treeMap();
              }

              this.chart.container(this.chartElement.nativeElement).credits().enabled(false);

              const groupControl = this.chartForm.get('group') as FormControl;
              const stackControl = this.chartForm.get('stack') as FormControl;
              let group = groupControl.value;
              let stack = stackControl.value;

              if (chartType === 'treemap') {
                group = 'none';
                stack = 'none';
                groupControl.setValue('none', { emitEvent: false });
                stackControl.setValue('none', { emitEvent: false });
                groupControl.disable({ emitEvent: false });
                stackControl.disable({ emitEvent: false });
              } else {
                groupControl.enable({ emitEvent: false });
                stackControl.enable({ emitEvent: false });
              }

              if (chartType === 'bar') {
                this.xLabel = 'y';
                this.yLabel = 'x';
              } else if (chartType === 'treemap') {
                this.xLabel = 'name';
                this.yLabel = 'value';
              } else {
                this.xLabel = 'x';
                this.yLabel = 'y';
              }

              if (group !== 'none') {
                groupByArray(sortedData, group)
                  .filter((x) => !!x.key)
                  .map((x) => ({
                    name: x.key,
                    data: anychart.data.set(x.values.map((v) => [v[form.x], v[form.y]])),
                  }))
                  .forEach((series) => {
                    let s: anychart.core.SeriesBase;

                    if (chartType === 'bar') {
                      s = (this.chart as anychart.charts.Cartesian).bar(series.data);
                    } else if (chartType === 'column') {
                      s = (this.chart as anychart.charts.Cartesian).column(series.data);
                    } else if (chartType === 'line') {
                      s = (this.chart as anychart.charts.Cartesian).line(series.data);
                    }

                    s.name(series.name);
                  });

                if (stack !== 'none') {
                  (this.chart as anychart.charts.Cartesian).yScale().stackMode(stack);
                }
              } else {
                if (chartType === 'treemap') {
                  const treeData = [
                    {
                      name: `${form.x} x ${form.y}`,
                      children: sortedData.map((row) => ({
                        name: row[form.x],
                        value: row[form.y],
                      })),
                    },
                  ];

                  (this.chart as anychart.charts.TreeMap).data(treeData);
                } else {
                  const cartesianData = sortedData.map((row) => [row[form.x], row[form.y]]);
                  (this.chart as anychart.charts.Cartesian).data(cartesianData);
                }
              }

              if (chartType !== 'treemap') {
                const chart = this.chart as anychart.charts.Cartesian;

                if (form.legend) {
                  chart
                    .legend()
                    .itemsLayout(form.layout)
                    .position(form.position)
                    .align(form.alignment)
                    .enabled(true);
                } else {
                  chart.legend(false);
                }

                if (form.xAxisLabel) {
                  chart.xAxis().title(form.x);
                }

                if (form.yAxisLabel) {
                  chart.yAxis().title(form.y);
                }
              }

              this.chart.draw();
            }),
            catchError((err) => {
              return EMPTY;
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.cd.markForCheck());

    this.chartConfigLoadUpdates$
      .pipe(
        tap(() => this.resetForm()),
        switchMap((chart) => this.filterSystem.getChartConfig(chart)),
        map((config) => config.chart_config),
        takeUntil(this.destroy$)
      )
      .subscribe((chartConfig) => {
        chartConfig.forEach((config) => {
          if (!config.config_value) {
            return;
          }

          if (config.config_item === 'bookmark') {
            this.form.patchValue({ bookmark: config.config_value }, { emitEvent: false });
            return;
          }

          if (config.config_item === 'chart_name') {
            this.form.patchValue({ chartName: config.config_value }, { emitEvent: false });
            return;
          }

          let configValue: string[];

          if (Array.isArray(config.config_value)) {
            configValue = config.config_value;
          } else {
            configValue = [config.config_value];
          }

          if (config.config_item === 'dimension_list') {
            this.form.patchValue(
              {
                dimensions: [...this.form.value.dimensions, ...configValue],
              },
              { emitEvent: false }
            );
          } else if (config.config_item === 'attribute_list') {
            this.form.patchValue(
              {
                attributes: [...this.form.value.attributes, ...configValue],
              },
              { emitEvent: false }
            );
          } else if (config.config_item === 'function_list') {
            this.form.patchValue(
              {
                functions: [...this.form.value.functions, ...configValue],
              },
              { emitEvent: false }
            );
          } else if (config.config_item === 'sort_order') {
            this.form.patchValue(
              {
                sortOrders: [...this.form.value.sortOrders, ...configValue],
              },
              { emitEvent: false }
            );
          } else if (config.config_item === 'clear_filter') {
            this.form.patchValue(
              {
                clearFilters: [...this.form.value.clearFilters, ...configValue],
              },
              { emitEvent: false }
            );
          } else if (config.config_item === 'substitute_filter') {
            this.form.patchValue(
              {
                substituteFilters: [...this.form.value.substituteFilters, ...configValue],
              },
              { emitEvent: false }
            );
          } else if (config.config_item === 'chart_type') {
            this.form.patchValue(
              {
                chartType: [...this.form.value.chartType, ...configValue],
              },
              { emitEvent: false }
            );
          }
        });

        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.chartSaved$.complete();

    this.chart?.dispose();
    this.chart = undefined;

    this.destroy$.next();
    this.destroy$.complete();
  }

  public dataSorted(data: unknown[]): void {
    this._sortedData$.next(data);
  }

  public run(): void {
    this.form.patchValue({});
  }

  public calcCharts(): void {
    this.chartForm.patchValue({});
  }

  public downloadChart(): void {
    if (this.chart) {
      this.chart.saveAsPng();
    }
  }

  public loadChart(chartName: string): void {
    if (!chartName) {
      return;
    }

    this.userChartsForm.reset('');
    this.chartConfigLoadUpdates$.next(chartName);
  }

  public saveChart(): void {
    const values = this.form.value;

    this.filterSystem
      .saveChartConfig(values.chartName, {
        chart_config: this.buildChartConfigFromForm(values),
      })
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(() => {
        this.chartSaved$.next();
        this.cd.markForCheck();
      });
  }

  public resetForm(): void {
    this.form.reset({
      chartName: '',
      bookmark: '',
      chartType: [],
      dimensions: [],
      attributes: [],
      functions: [],
      sortOrders: [],
      clearFilters: [],
      substituteFilters: [],
      page: 1,
      pageSize: 10,
    });
  }

  private buildChartConfigFromForm(values: any): ConfigNameValue[] {
    return [
      { config_item: 'chart_name', config_value: values.chartName },
      {
        config_item: 'chart_type',
        config_value: values.chartType,
      },
      { config_item: 'bookmark', config_value: values.bookmark },
      { config_item: 'attribute_list', config_value: values.attributes },
      { config_item: 'dimension_list', config_value: values.dimensions },
      { config_item: 'function_list', config_value: values.functions },
      { config_item: 'sort_order', config_value: values.sortOrders },
      { config_item: 'clear_filter', config_value: values.clearFilters },
      { config_item: 'substitute_filter', config_value: values.substituteFilters },
    ];
  }

  private matchWord(value: string, cursorPosition: number): RegExpExecArray {
    const regex = /\w+/gm;

    let m: RegExpExecArray;
    let matchWord: RegExpExecArray;

    // tslint:disable-next-line: no-conditional-assignment
    while ((m = regex.exec(value)) !== null) {
      // This is necessary to avoid infinite loops with zero-width matches
      if (m.index === regex.lastIndex) {
        regex.lastIndex++;
      }

      if (m.index >= cursorPosition) {
        break;
      }
      matchWord = m;
    }

    return matchWord;
  }
}
