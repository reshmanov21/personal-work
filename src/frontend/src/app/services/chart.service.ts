import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FiltersService, UserFilters, FilterNameValue } from './filters.service';
import { shareReplay, switchMap, map, startWith, tap } from 'rxjs/operators';
import { Observable, combineLatest, of } from 'rxjs';
import { ApiResult } from '../models/api-results';
import { Loadable } from '../models/loading';
import moment from 'moment';

export type ConfigItemNames =
  | 'chart_name'
  | 'dimension_list'
  | 'attribute_list'
  | 'function_list'
  | 'sort_order'
  | 'clear_filter'
  | 'substitute_filters';

export interface Overrides extends ChartConfig, UserFilters {}

export interface ChartConfig {
  chart_config: ConfigNameValue[];
}

export interface ConfigNameValue {
  config_item: ConfigItemNames;
  config_value: (string | number)[] | null;
}

interface ChartData<T> {
  chartData: T[];
}

interface ChartPageData<T> extends ChartData<T> {
  rows: string;
  totalRows: string;
  page: string;
  totalPages: string;
}

interface ChartError {
  Chart_Api_Error: string;
}

interface ChartWarning {
  Chart_Api_Warning: string;
}

export interface PageNumbers {
  page: number;
  pageSize: number;
}

type FnGetChart<T> = ChartData<T> | ChartPageData<T> | ChartError | ChartWarning;

export const emptyDatefilters: FilterNameValue[] = [
  { filter_name: 'date_from', filter_value: '1970-01-01' },
  { filter_name: 'date_to', filter_value: moment().endOf('year').format('YYYY-MM-DD') },
];

export const emptyUserFilters: FilterNameValue[] = [
  { filter_name: 'call_recording_id', filter_value: null },
  { filter_name: 'call_ani', filter_value: null },
  { filter_name: 'call_dnis', filter_value: null },
  { filter_name: 'call_cti_id', filter_value: null },
  { filter_name: 'call_day_of_week', filter_value: null },
  { filter_name: 'agent_name', filter_value: null },
  { filter_name: 'call_supervisor', filter_value: null },
  { filter_name: 'call_direction', filter_value: null },
  { filter_name: 'call_queue', filter_value: null },
  { filter_name: 'call_site', filter_value: null },
  { filter_name: 'call_group', filter_value: null },
  { filter_name: 'call_market', filter_value: null },
  { filter_name: 'call_xucid', filter_value: null },
  { filter_name: 'customer_number', filter_value: null },
  { filter_name: 'customer_state', filter_value: null },
  { filter_name: 'customer_region', filter_value: null },
  { filter_name: 'business_line', filter_value: null },
  { filter_name: 'call_motive_a', filter_value: null },
  { filter_name: 'call_motive_b', filter_value: null },
  { filter_name: 'agent_tsvector', filter_value: null },
  { filter_name: 'caller_tsvector', filter_value: null },
  { filter_name: 'rcc_name', filter_value: null },
  { filter_name: 'rcc_required', filter_value: null },
  { filter_name: 'rcc_present', filter_value: null },
  { filter_name: 'rcc_hit', filter_value: null },
  { filter_name: 'rcc_miss', filter_value: null },
  { filter_name: 'duration_from', filter_value: null },
  { filter_name: 'duration_to', filter_value: null },
  { filter_name: 'sentiment_from', filter_value: null },
  { filter_name: 'sentiment_to', filter_value: null },
  { filter_name: 'transfer_count_from', filter_value: null },
  { filter_name: 'transfer_count_to', filter_value: null },
  { filter_name: 'from_queue', filter_value: null },
  { filter_name: 'to_queue', filter_value: null },
  { filter_name: 'interaction_type', filter_value: null },
];

export function isChartError(object: any): object is ChartError {
  return 'Chart_Api_Error' in object;
}

export function isChartWarning(object: any): object is ChartWarning {
  return 'Chart_Api_Warning' in object;
}

export function isChartPageData<T>(object: any): object is ChartPageData<T> {
  return 'page' in object;
}

@Injectable({
  providedIn: 'root',
})
export class ChartService {
  private _chart$: { [chartId: string]: Observable<ApiResult<unknown>> } = {};

  constructor(private http: HttpClient, private filtersService: FiltersService) {}

  public getSavedCharts(): Observable<Loadable<string[]>> {
    return this.http.get<{ chart_name: string[] }>('fn_get_chart_list').pipe(
      map((x) => ({ loading: false, data: x.chart_name })),
      startWith({ loading: true })
    );
  }

  public getChart<T>(
    chartId: string,
    pageUpdates?: Observable<PageNumbers>,
    configOverride?: Observable<Overrides>,
    ignoreCache = false
  ): Observable<ApiResult<T[]>> {
    if (ignoreCache || !this._chart$[chartId]) {
      let page$: Observable<Loadable<PageNumbers>>;
      let config$: Observable<Loadable<Overrides>>;

      if (pageUpdates) {
        page$ = new Observable((sub) => {
          pageUpdates.subscribe(
            (pages) => {
              sub.next({ loading: true });
              sub.next({ loading: false, data: pages });
            },
            (error) => sub.error(error),
            () => sub.complete()
          );
        });
      } else {
        page$ = of({ loading: false, data: { page: 0, pageSize: 0 } });
      }

      if (configOverride) {
        config$ = new Observable((sub) => {
          configOverride.subscribe(
            (conf) => {
              sub.next({ loading: true });
              sub.next({ loading: false, data: conf });
            },
            (error) => sub.error(error),
            () => sub.complete()
          );
        });
      } else {
        config$ = of({ loading: false, data: { user_filters: [], chart_config: [] } });
      }

      this._chart$[chartId] = combineLatest([
        this.filtersService.getFilterChanges(),
        page$,
        config$,
      ]).pipe(
        switchMap(([filterChanges, pageNumbers, override]) => {
          if (filterChanges.loading || pageNumbers.loading || override.loading) {
            return of({ loading: true });
          }

          return this.http
            .post<FnGetChart<T>>('fn_get_chart2', override.data, {
              params: {
                chartId,
                pageNumber: pageNumbers.data.page.toString(),
                pageSize: pageNumbers.data.pageSize.toString(),
              },
            })
            .pipe(
              switchMap((x) => {
                if (isChartError(x)) {
                  return of({
                    loading: false,
                    error: x.Chart_Api_Error,
                  });
                }

                if (isChartWarning(x)) {
                  return of({
                    loading: false,
                    warn: x.Chart_Api_Warning,
                  });
                }

                if (isChartPageData<T>(x)) {
                  return of({
                    loading: false,
                    pagination: {
                      rows: x.rows,
                      totalRows: x.totalRows,
                      page: x.page,
                      totalPages: x.totalPages,
                    },
                    data: x.chartData,
                  });
                }

                return of({
                  loading: false,
                  data: x.chartData,
                });
              })
            );
        }),
        // catchError((err) => of({ loading: false, error: err })),
        shareReplay(1)
      );
    }

    return this._chart$[chartId] as Observable<ApiResult<T[]>>;
  }

  public getChartConfig(chartName: string): Observable<ChartConfig> {
    return this.http.get<ChartConfig>('fn_get_chart_config', { params: { chartName } });
  }

  public saveChartConfig(chartName: string, config: ChartConfig): Promise<void> {
    return this.http
      .put<void>('fn_set_chart_config', config, { params: { chartName } })
      .toPromise();
  }

  public getBookmarks(): Observable<string[]> {
    return this.http.get<{ bookmark_name: string[] }>('fn_get_bookmark_list').pipe(
      tap((result) => console.log('get bookmark list', result)),
      map((result) => result.bookmark_name)
    );
  }

  public getBookmark(bookmark: string, copyDates: boolean): Observable<unknown> {
    return this.http
      .get<unknown>('fn_get_bookmark', {
        params: { bookmark, copyDates: copyDates.toString() },
      })
      .pipe(tap((result) => console.log('get bookmark', result)),
      switchMap(_ => this.filtersService.refreshFilters()));
  }

  public setBookmark(bookmark: string): Observable<unknown> {
    return this.http
      .put<unknown>('fn_set_bookmark', undefined, { params: { bookmark } })
      .pipe(tap((result) => console.log('set bookmark', result)));
  }
}
