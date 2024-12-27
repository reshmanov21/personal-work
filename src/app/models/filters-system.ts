import { HttpClient } from '@angular/common/http';
import { Resolve } from '@angular/router';
import { combineLatest, Observable, of, ReplaySubject } from 'rxjs';
import { map, startWith, switchMap, switchMapTo, tap } from 'rxjs/operators';
import { setCurrentSystem } from '../filter-system-provider';
import { ErrorService } from '../services/error.service';
import { ApiResult } from './api-results';

import {
  BinarySwitchFilter,
  DateFilter,
  Filter,
  FilterNameValue,
  ListFilter,
  ValueListFilter,
} from './filters';
import { FilterSummary } from './interaction-summary';
import { Loadable, Loading } from './loading';

import { merge } from 'lodash';
import { Turn } from './transcript';
import { databaseError, databaseWarning } from './utils';
import { Compliance } from './interaction';

export const RESET_FILTERS: FilterNameValue = { filter_name: 'resetSession', filter_value: 'true' };

export const RESET_ALL_FILTERS: FilterNameValue = {
  filter_name: 'resetAllSession',
  filter_value: 'true',
};

export type DictionaryLookup<Names extends string> = { [key in Names]?: string };

export type DictionaryFormat =
  | 'timestamp without time zone'
  | 'text'
  | 'jsonb_mapped_field'
  | 'jsonb'
  | 'numeric'
  | 'integer'
  | 'date'
  | 'double precision'
  | 'bigint'
  | 'time'
  | 'timestamp'
  | 'time without time zone';

export interface DictionaryItem<Names extends string = string> {
  data_field: Names;
  data_format: DictionaryFormat;
  data_source: string;
  data_field_description: string;
  data_field_alias: string;
  data_alias_singular: string;
  list_filter_name: Names;
  list_has_values: 'Y' | null;
  hidden: boolean;
  max_range_filter: Names;
  min_range_filter: Names;
  binary_filter_name: Names;
  control_group: string;
  sort_order: number;
  free_text_filter?: Names;
}

export interface DictionaryResponse {
  fn_set_data_dictionary: 'Success';
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export interface ClientConfig {
  CI_ENABLE_QA_FORM: boolean;
  CI_ENABLE_VIDEO_SCREENING: boolean;
  CI_ENABLE_SUMMARY_SCORING: boolean;
  CI_QA_FORM: any;
  CI_QA_SUPERVISORS: any;
}

export interface ListNameValue<Names extends string = string> {
  list_name: Names;
  list_values: string[];
  sort_orders?: string[];
}

export interface NewSessionResponse {
  new_session: string;
}

export type ConfigItemNames =
  | 'chart_name'
  | 'chart_type'
  | 'dimension_list'
  | 'attribute_list'
  | 'function_list'
  | 'sort_order'
  | 'clear_filter'
  | 'substitute_filter'
  | 'bookmark';

export interface ConfigNameValue {
  config_item: ConfigItemNames;
  config_value: string[] | string | null;
}

export interface ChartConfig {
  chart_config: ConfigNameValue[];
}

interface ChartData<T> {
  chartData?: T[];
  adminData?: T[];
}

interface ChartPageData<T> extends ChartData<T> {
  rows: string;
  totalRows: string;
  page: string;
  totalPages: string;
}

export interface LoadBookmarkResult {
  fn_get_bookmark: string;
}

export interface SaveBookmarkResult {
  fn_set_bookmark: 'Success';
}

export interface DeleteBookmarkResult {
  fn_delete_bookmark: 'Success';
}

export interface BookmarkError {
  Bookmark_Api_Error: string;
}

export enum ExportNames {
  bookmark = 'bookmark',
  format = 'format',
  frequency = 'frequency',
  group = 'group',
  schedule = 'schedule',
  timezone = 'timezone',
  user_id = 'user_id',
}

export interface ExportSummary {
  export_file_creation_time: string;
  export_name: string;
  export_last_timed_url?: string;
}

export interface ExportResult {
  Result: string;
  S3PresignedUrl: string;
}

export interface Export {
  export: boolean;
  export_name: string;
  export_file_name: string;
  exclude_fields: string[];
  user_id: string;
  user_session: string;
  created_timestamp: string;
  chart_name: string;
  request_json: unknown;
  bookmark: string;
  alias_field_names: string;
  format: string;
  frequency: string;
  schedule: string;
  export_s3_timeout: string;
  relative_bookmark_dates: string;
  export_request_date: string;
  export_start_date: string;
  export_last_scheduled_date: string;
  timezone: string;
  export_max_rows: number;
  user_distribution_list: UserDistributionList;
  group_distribution_list: GroupDistributionList;
  export_last_timed_url: string;
  export_file_creation_time: string;
  export_last_s3_bucket: string;
  export_rows_processed: number;
  export_last_time_elapsed: string;
  export_notification_published: string;
  export_notification_id: string;
  export_status: string;
  export_error_code: string;
  export_success_code: ExportResult;
  export_config: ChartConfig & unknown;
  export_filter: unknown;
}

export interface UserDistributionList {
  user_id: string[];
}

export interface GroupDistributionList {
  group: string[];
}

export function isChartPageData<T>(object: any): object is ChartPageData<T> {
  return 'page' in object;
}

export interface Endpoints {
  filtersEndpoints: {
    set: string;
  };
  chartEndpoints: {
    get: string;
  };
  chartConfigEndpoints?: {
    list: string;
    get: string;
    set: string;
  };
  sessionDataEndpoints?: {
    set: string;
  };
  bookmarkEndpoints?: {
    list: string;
    get: string;
    set: string;
    delete: string;
  };
  dictionaryEndpoints?: {
    update: string;
  };
  dataEndpoints?:{
    update: string;
  }
}

export abstract class FilterSystem<
  Names extends string = string,
  SessionData = unknown,
  KnownChartData = unknown,
  ChartFilterOverrides = unknown,
  ChartOverrides = Partial<ChartConfig & ChartFilterOverrides>
> implements Resolve<FilterSystem<Names>> {
  private _bookmarks: string[];
  private _exports: ExportSummary[];
  private _aliasOf: DictionaryLookup<Names> = {};
  private _singularAliasOf: DictionaryLookup<Names> = {};

  protected _markedForChange = false;
  protected _systemInitialised$: Observable<FilterSystem<Names>>;
  protected _filtersUpdated$ = new ReplaySubject<Loading>(1);

  protected _sessionId: string;
  protected _summary: FilterSummary;
  protected _sessionData: SessionData;

  protected _dictionary: DictionaryItem<Names>[];

  protected _savedCharts: string[];

  public exportFilters: Record<ExportNames, string[]>;

  public get markedForChange(): boolean {
    return this._markedForChange;
  }

  public get sessionId(): string {
    return this._sessionId;
  }

  public get summary(): FilterSummary {
    return this._summary;
  }

  public get sessionData(): SessionData {
    return this._sessionData;
  }

  public get savedCharts(): string[] {
    return this._savedCharts;
  }

  public get supportsBookmarks(): boolean {
    return !!this.endpoints.bookmarkEndpoints;
  }

  public get bookmarks(): string[] {
    return this._bookmarks;
  }

  public get exports(): ExportSummary[] {
    return this._exports;
  }

  public get dictionary(): DictionaryItem<Names>[] {
    return this._dictionary;
  }

  public get aliasOf(): DictionaryLookup<Names> {
    return this._aliasOf;
  }

  public get singularAliasOf(): DictionaryLookup<Names> {
    return this._singularAliasOf;
  }

  public readonly filtersUpdated$ = this._filtersUpdated$.asObservable();

  constructor(
    public readonly filters: Filter<Names>[],
    protected http: HttpClient,
    protected errorService: ErrorService,
    private endpoints: Endpoints,
    protected filterOverridePropertyKey: string
  ) {}

  resolve(): Observable<FilterSystem<Names>> {
    return this.initialiseSystem().pipe(tap(() => setCurrentSystem(this)));
  }

  abstract initialiseSystem(): Observable<FilterSystem<Names>>;

  public markChanged(): void {
    this._markedForChange = true;
  }

  public canSetFilter(name: Names): boolean {
    const filter = this.filters.find((x) => x.dictionary.data_field === name);

    return filter instanceof ListFilter || filter instanceof ValueListFilter;
  }

  public setFilter(name: Names, value: string, toggleSelection = false): void {
    const filter = this.filters.find((x) => x.dictionary.data_field === name);

    if (filter instanceof DateFilter) {
      filter.from = new Date(value);
      filter.to = new Date(value);
      filter.dateRange = undefined;
      this.markChanged();
      return;
    }

    if (filter instanceof ListFilter) {
      filter.list.push(value);
      this.markChanged();
      return;
    }

    if (filter instanceof ValueListFilter) {
      const valueListItem = filter.list.find((x) => x.name === value);

      if (valueListItem) {
        const result = toggleSelection ? !valueListItem.selected : true;

        if (valueListItem.selected !== result) {
          valueListItem.selected = result;
          this.markChanged();
        }

        return;
      }
    }

    if (filter instanceof BinarySwitchFilter) {
      if (toggleSelection) {
        filter.value = !filter.value;
      } else {
        filter.value = !!value;
      }

      this.markChanged();
      return;
    }

    throw new Error(
      `Tried to set a filter '${name}' to value '${value}' but I don't know how to set that filter type.`
    );
  }

  /** Pushes an update to the users filters to the server with what the user currently has set */
  public updateFilters(): void {
    if (this.markedForChange) {
      this._filtersUpdated$.next({ loading: true });

      this._markedForChange = false;

      this._systemInitialised$
        .pipe(
          // update filters requires current state which would be called
          // potentially before system initialised is complete
          switchMap(() => {
            const overrrides = {};
            overrrides[this.filterOverridePropertyKey] = this.getFilterValues();
            const timeFilterValues = [
              'metrics_hold_time_from', 'metrics_hold_time_to', 
              'metrics_mute_time_from', 'metrics_mute_time_to', 
              'metrics_talk_time_from', 'metrics_talk_time_to',
              'metrics_handling_time_from', 'metrics_handling_time_to',
              'metrics_queue_wait_time_from', 'metrics_queue_wait_time_to',
              'metrics_call_wrapup_time_from', 'metrics_call_wrapup_time_to'
            ]
            overrrides[this.filterOverridePropertyKey].forEach(filter => {
              if (filter.filter_value != null && timeFilterValues.includes(filter.filter_name)) {
                filter.filter_value = (parseFloat(filter.filter_value) * 1000 ).toString();
              }
            })
            return this.setUserFilters(overrrides);
          }),
          switchMapTo(this.getUserFilters())
        )
        .subscribe(() => this._filtersUpdated$.next({ loading: false }));
    }
  }

  /** Pushes a full reset of the users filters to a clean slate */
  public resetFilters(): void {
    this._filtersUpdated$.next({ loading: true });

    this._markedForChange = false;

    this.destroyAllFilters();

    const overrides = {};
    overrides[this.filterOverridePropertyKey] = [RESET_FILTERS];

    this._systemInitialised$
      .pipe(switchMapTo(this.setUserFilters(overrides)), switchMapTo(this.getUserFilters()))
      .subscribe(() => this._filtersUpdated$.next({ loading: false }));
  }

  /** Reloads the users filter state from the server overriding anything they have locally */
  public reloadFilters(): void {
    this._filtersUpdated$.next({ loading: true });

    this._markedForChange = false;

    this.destroyAllFilters();

    this._systemInitialised$
      .pipe(switchMapTo(this.getUserFilters()))
      .subscribe(() => this._filtersUpdated$.next({ loading: false }));
  }

  public destroyAllFilters(): void {
    for (const filter of this.filters) {
      filter.destroyComponentInstance();
    }
  }

  public updateSessionData(data?: Partial<SessionData>): Observable<SessionData> {
    if (!this.endpoints.sessionDataEndpoints) {
      throw new Error('This filter system does not support session data yet');
    }

    const newData = merge(this.sessionData, data);

    return this.http
      .put<SessionData>(this.endpoints.sessionDataEndpoints.set, newData)
      .pipe(tap((result) => (this._sessionData = result)));
  }

  public updateDictionary(items: DictionaryItem<Names>[]): Observable<Loading> {
    if (!this.endpoints.dictionaryEndpoints) {
      throw new Error('This filter system does not support a data dictionary yet');
    }

    return this.http
      .post<DictionaryResponse>(
        this.endpoints.dictionaryEndpoints.update,
        // hidden is stored as string, parse this back to a string
        items.map((i) => ({ ...i, hidden: i.hidden.toString() }))
      )
      .pipe(
        map((response) => {
          const error = databaseError(response);

          if (error) {
            return { loading: false, error };
          } else {
            for (const item of items) {
              const dictionaryItem = this.dictionary.find((x) => x.data_field === item.data_field);

              if (dictionaryItem) {
                Object.assign(dictionaryItem, item);
                this.aliasOf[item.data_field] = item.data_field_alias;
                this.singularAliasOf[item.data_field] = item.data_alias_singular;
              } else {
                console.warn(
                  'Failed to find dictionary item',
                  item.data_field,
                  'passed in item was',
                  item
                );
              }
            }

            return { loading: false };
          }
        }),
        startWith({ loading: true })
      );
  }

  public loadBookmarks(): Observable<string[]> {
    if (!this.endpoints.bookmarkEndpoints) {
      throw new Error('This filter system does not support bookmarks yet');
    }

    if (this.bookmarks) {
      return of(this.bookmarks);
    }

    return this.http.get<{ bookmark_name: string[] }>(this.endpoints.bookmarkEndpoints.list).pipe(
      map((result) => result.bookmark_name),
      tap((bookmarks) => (this._bookmarks = bookmarks || []))
    );
  }

  public loadBookmark(bookmark: string, copyDates: boolean): Observable<unknown> {
    if (!this.endpoints.bookmarkEndpoints) {
      throw new Error('This filter system does not support bookmarks yet');
    }

    this._filtersUpdated$.next({ loading: true });

    return this.http
      .get<LoadBookmarkResult | BookmarkError>(this.endpoints.bookmarkEndpoints.get, {
        params: { bookmark, copyDates: copyDates.toString() },
      })
      .pipe(
        tap((response) => {
          const error = databaseError(response);

          if (error) {
            this.errorService.setError(error);

            return;
          }

          const warn = databaseWarning(response);

          if (warn) {
            this.errorService.setError(warn);
          }
        }),
        switchMap(() => this.getUserFilters()),
        tap(() => this._filtersUpdated$.next({ loading: false }))
      );
  }

  public saveBookmark(bookmark: string): Observable<SaveBookmarkResult | BookmarkError> {
    if (!this.endpoints.bookmarkEndpoints) {
      throw new Error('This filter system does not support bookmarks yet');
    }

    return this.http
      .post<SaveBookmarkResult | BookmarkError>(this.endpoints.bookmarkEndpoints.set, undefined, {
        params: { bookmark },
      })
      .pipe(tap(() => this.bookmarks.push(bookmark)));
  }

  public deleteBookmark(bookmark: string): Observable<DeleteBookmarkResult | BookmarkError> {
    if (!this.endpoints.bookmarkEndpoints) {
      throw new Error('This filter system does not support bookmarks yet');
    }

    return this.http
      .delete<DeleteBookmarkResult | BookmarkError>(this.endpoints.bookmarkEndpoints.delete, {
        params: { bookmark },
      })
      .pipe(tap(() => (this._bookmarks = this.bookmarks.filter((b) => b !== bookmark))));
  }

  public loadSavedCharts(): Observable<string[]> {
    if (!this.endpoints.chartConfigEndpoints) {
      throw new Error('This filter system does not support chart config yet');
    }

    if (this.savedCharts) {
      return of(this.savedCharts);
    }

    return this.http.get<{ chart_name: string[] }>(this.endpoints.chartConfigEndpoints.list).pipe(
      map((result) => result.chart_name),
      tap((charts) => (this._savedCharts = charts || []))
    );
  }

  public getChartConfig(chartName: string): Observable<ChartConfig> {
    if (!this.endpoints.chartConfigEndpoints) {
      throw new Error('This filter system does not support chart config yet');
    }

    return this.http.get<ChartConfig>(this.endpoints.chartConfigEndpoints.get, {
      params: { chartName },
    });
  }

  public saveChartConfig(chartName: string, config: ChartConfig): Observable<string[]> {
    if (!this.endpoints.chartConfigEndpoints) {
      throw new Error('This filter system does not support chart config yet');
    }

    return this.http
      .put<void>(this.endpoints.chartConfigEndpoints.set, config, { params: { chartName } })
      .pipe(
        tap(() => (this._savedCharts = undefined)),
        switchMap(() => this.loadSavedCharts())
      );
  }

  public getChart<T = KnownChartData>(
    chartId: string,
    pagination?: Pagination | Observable<Pagination>,
    config?: ChartOverrides | Observable<ChartOverrides>
  ): Observable<ApiResult<T[]>> {
    const latestOf: [
      Observable<Loading>,
      Observable<Loadable<Pagination>> | [Pagination],
      Observable<Loadable<ChartOverrides>> | [ChartOverrides]
    ] = [
      this.filtersUpdated$,
      pagination instanceof Observable
        ? pagination.pipe(switchMap((data) => of({ loading: true }, { loading: false, data })))
        : [pagination],
      config instanceof Observable
        ? config.pipe(switchMap((data) => of({ loading: true }, { loading: false, data })))
        : [config],
    ];

    return combineLatest(latestOf).pipe(
      switchMap(([update, paginationResult, configResult]) => {
        if (
          update.loading ||
          (paginationResult as Loading)?.loading ||
          (configResult as Loading)?.loading
        ) {
          return of({ loading: true });
        }

        const pageData: Pagination =
          (paginationResult as Loadable<Pagination>)?.data || (paginationResult as Pagination);

        const configData: ChartOverrides =
          (configResult as Loadable<ChartOverrides>)?.data || (configResult as ChartOverrides);

        return this.http
          .post<ChartData<T> | ChartPageData<T>>(
            this.endpoints.chartEndpoints.get,
            configData || {},
            {
              params: {
                chartId,
                pageNumber: pageData?.page?.toString() || (pageData?.pageSize ? '1' : '0'),
                pageSize: pageData?.pageSize?.toString() || (pageData?.page ? '25' : '0'),
              },
            }
          )
          .pipe(
            switchMap((x) => {
              const error = databaseError(x);

              if (error) {
                this.errorService.setError(error, { details: chartId });

                return of({
                  loading: false,
                  error,
                });
              }

              const warn = databaseWarning(x);

              if (warn) {
                return of({
                  loading: false,
                  warn,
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
                  data: x.chartData || x.adminData,
                });
              }

              return of({
                loading: false,
                data: x.chartData || x.adminData,
              });
            }),
            startWith({ loading: true })
          );
      })
    );
  }

  public getExportFilterLists(): Observable<Record<ExportNames, string[]>> {
    if (this.exportFilters) {
      return of(this.exportFilters);
    }

    return this._systemInitialised$.pipe(
      switchMapTo(
        this.http.get<ListNameValue[]>('fn_get_export_filter_lists').pipe(
          map((lists) => {
            const mapped = {} as Record<ExportNames, string[]>;

            lists.forEach((list) => {
              mapped[list.list_name] = list.list_values;
            });

            return mapped;
          }),
          tap((exportFilters) => (this.exportFilters = exportFilters))
        )
      )
    );
  }

  public loadExports(): Observable<ExportSummary[]> {
    if (this.exports) {
      return of(this.exports);
    }

    return this.http
      .get<ExportSummary[]>('fn_get_export_list')
      .pipe(tap((exports) => (this._exports = exports || [])));
  }

  public getExport(ex: string | ExportSummary): Observable<Export> {
    const exportName = typeof ex === 'string' ? ex : ex.export_name;

    return this.http
      .get<Export>('fn_get_export', {
        params: { name: exportName },
      })
      .pipe(
        tap((result) => {
          const existingExport = this._exports.find((x) => x.export_name === exportName);

          if (existingExport) {
            Object.assign(existingExport, result);
          }
        })
      );
  }

  public newExport(
    chartId: string,
    pagination?: Pagination,
    config?: ChartOverrides & { export_config?: Export }
  ): Observable<ExportResult> {
    return this.http
      .post<ExportResult>(
        this.endpoints.chartEndpoints.get,
        merge(
          {
            export_config: { export: true } as Export,
          },
          config
        ),
        {
          params: {
            chartId,
            pageNumber: pagination?.page?.toString() || '1',
            pageSize: pagination?.pageSize?.toString() || '0',
          },
        }
      )
      .pipe(
        switchMap((result) => {
          this._exports = undefined;
          return this.loadExports().pipe(map(() => result));
        })
      );
  }

  public saveExport(name: string, ex: Export): Observable<ExportResult> {
    return this.http
      .put<ExportResult>('fn_put_export', ex, { params: { name } })
      .pipe(
        switchMap((result) => {
          this._exports = undefined;
          return this.loadExports().pipe(map(() => result));
        })
      );
  }

  public deleteExport(ex: Export | ExportSummary): Observable<unknown> {
    return this.http
      .delete<unknown>('fn_delete_export', { params: { name: ex.export_name } })
      .pipe(
        tap(() => (this._exports = this.exports.filter((b) => b.export_name !== ex.export_name)))
      );
  }

  public getTranscript(callRecordingId: string): Observable<Turn[]> {
    return this.http.post<Turn[]>(
      'fn_get_transcript',
      {},
      {
        params: { callRecordingId },
      }
    );
  }

  public getComplianceData(jsonObject: any): Observable<Compliance> {
    return this.http.post<Compliance>(
      'fn_get_compliance_data',
      jsonObject,
      {}
    );
  }
  public getOnDemandTranscript(call_recording_timestamp: string, call_recording_id: string): any {
    let temp = false;
    return this.http.post<unknown>(
      'media-processing/process-transcript',
      {
        "call_recording_timestamp": call_recording_timestamp,
        "call_recording_id": call_recording_id
      }
    )
    .pipe(
      tap((response) => {
        if(response["status"]){
          if(response["status"] == 'IN_PROGRESS'){                        
          temp = true;
          return temp;
          }
        }
        return temp;
      })
    )
    .subscribe(() => this._filtersUpdated$.next({ loading: false }));
  }

  public exportTranscript(
    callRecordingId: string,
    config?: { export_config: Export }
  ): Observable<ExportResult> {
    return this.http.post<ExportResult>(
      'fn_get_transcript',
      merge(
        {
          export_config: { export: true } as Export,
        },
        config
      ),
      { params: { callRecordingId } }
    );
  }

  public updateQaFormJson(interaction_id : string, jsonObject : any, htmlMessage: any) : any{
    return this.http.post<unknown>
    (
      'fn_set_qa_form_json', 
      jsonObject,
      {
        params: { 
          interactionId: interaction_id 
        },
      }
    )
    .pipe(
      tap((response) => {
        const error = databaseError(response);
        if (error) {
          this.errorService.setError('Something went wrong while setting user filters', {
            details: error,
          });
          console.log("error in http request fn_set_qa_form: ", error);
          return;
        }
      })
    )
    .subscribe(() => this._filtersUpdated$.next({ loading: false }));
  } 

  public updateAgentApproval(interaction_id : string, jsonObject : any) : any{
    return this.http.post<unknown>
    (
      'fn_set_agent_approval', 
      jsonObject,
      {
        params: { 
          interactionId: interaction_id 
        },
      }
    )
    .pipe(
      tap((response) => {
        const error = databaseError(response);
        if (error) {
          this.errorService.setError('Something went wrong while setting user filters', {
            details: error,
          });
          console.log("error in http request fn_set_agent_approval: ", error);
          return;
        }
      })
    )
    .subscribe(() => this._filtersUpdated$.next({ loading: false }));
  } 

  public sendEmail(emailTo : string, emailCC : string, subject : string, htmlMessage: String) : any{
    return this.http.post<String>
    (
      'fn_send_email', 
      htmlMessage,
      {
        params: { 
          emailTo: emailTo,
          emailCC:  emailCC,
          subject: subject
        }
      }
      
    )
    .pipe(
      tap((response) => {
        
        console.log("response from send email:  ", response);
        return;
      })
    )
    .subscribe(() => this._filtersUpdated$.next({ loading: false }));
  }

  public getFilterValues(): FilterNameValue[] {
    const currentFilters: FilterNameValue[] = [];

    this.filters.forEach((filter) => {
      currentFilters.push(...filter.getFilterValues());
    });

    return currentFilters;
  }

  protected abstract getUserFilters(): Observable<FilterNameValue[]>;

  public setUserFilters(filters: unknown): Observable<unknown> {
    return this.http.post<unknown>(this.endpoints.filtersEndpoints.set, filters, {params: { sessionId: this._sessionId }}).pipe(
      tap((response) => {
        const error = databaseError(response);
        if (error) {
          this.errorService.setError('Something went wrong while setting user filters', {
            details: error,
          });
          return;
        }
      })
    );
  }

  protected setFilters(filters: FilterNameValue<Names>[]): void {
    for (const filter of this.filters) {
      filter.reset();
    }

    // Ignore the changes from reset. We are fully updating the filters.
    this._markedForChange = false;

    for (const userFilter of filters) {
      const filter = this.filters.find((x) => x.matchesFilterName(userFilter.filter_name));

      if (!filter) {
        console.warn(
          'Filter type not found (dictionary did not match to any known filter)',
          userFilter
        );

        continue;
      }

      if (!filter.setFilterValue(userFilter)) {
        console.warn('filter was not found', userFilter, 'filter found', filter);
      }
    }

    for (const filter of this.filters) {
      filter.update();
    }
  }
}
