import { Injectable } from '@angular/core';
import { ReplaySubject, zip, Subject, of } from 'rxjs';
import { SearchFilter } from '../models/search-filter';
import { HttpClient } from '@angular/common/http';
import { Filters, DynamicFilters, RangeFilters } from '../models/filters';
import { debounceTime, tap, switchMap, take } from 'rxjs/operators';
import { FilterCategory } from '../models/filter-category';
import { FilterSpecificity } from '../models/filter-specificity';
import { InteractionSummary } from '../models/interaction-summary';
import { Loading, Loadable } from '../models/loading';
import { SessionService } from './session.service';

import { UserData } from '../models/user-data';
import { UserDataService } from './user-data.service';

import { startOfYear, endOfYear, formatISO, parseISO } from 'date-fns';
import { FilterRange } from '../models/filter-range';
import { DataDictionaryService, FilterNames } from './data-dictionary.service';
import { QuerySearchJoin } from '../models/query-search-join';
import { ErrorService } from './error.service';
import Base64 from 'crypto-js/enc-base64';
import md5 from 'crypto-js/md5';

export const emptyDatefilters: FilterNameValue[] = [
  { filter_name: FilterNames.date_from, filter_value: '1970-01-01' },
  {
    filter_name: FilterNames.date_to,
    filter_value: formatISO(endOfYear(new Date()), { representation: 'date' }),
  },
  { filter_name: FilterNames.date_range, filter_value: null },
];

export function getEmptyUserFilters(): FilterNameValue[] {
  return Object.values(FilterNames)
    .filter(
      (x) =>
        x !== FilterNames.date_from && x !== FilterNames.date_to && x !== FilterNames.date_range
    )
    .map((x) => ({ filter_name: x, filter_value: null }));
}

export interface UserDataResponse {
  user_data: Partial<UserData>;
}

export interface NewSessionResponse {
  new_session: string;
}

export interface SetUserFilterResponse {
  fn_set_filter: 'Success' | 'User Session Reset';
}

export interface UserFilters {
  user_filters: FilterNameValue[];
}

export interface FilterNameValue {
  filter_name: FilterNames;
  filter_value: string | null;
}

export type FnGetFilterLists = ListNameValue[];

export type FnCreateSession =
  | [
      NewSessionResponse,
      InteractionSummary | FilterError | FilterWarning,
      UserFilters,
      { user_data: UserData }
    ]
  | (UserDataResponse & NewSessionResponse & FilterError)
  | SessionApiError;

export interface ListNameValue {
  list_name: FilterNames;
  list_values: string[];
  sort_orders?: string[];
}

export interface SessionApiError {
  Session_Api_Error: string;
}

export interface FilterError {
  Filter_Api_Error: string;
}

export interface FilterWarning {
  Filter_Api_Warning: string;
}

export function isSessionError(object: any): object is SessionApiError {
  return 'Session_Api_Error' in object;
}

export function isFilterError(object: any): object is FilterError {
  return 'Filter_Api_Error' in object;
}

export function isFilterWarning(object: any): object is FilterWarning {
  return 'Filter_Api_Warning' in object;
}

export const ignoredFilterNames: FilterNames[] = [
  FilterNames.date_range,
  FilterNames.date_from,
  FilterNames.date_to,
  FilterNames.agent_tsvector,
  FilterNames.caller_tsvector,
];

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  private _updateFilters$ = new Subject<boolean>();
  private _filterChangesLoading$ = new ReplaySubject<Loading>(1);
  private _summaryCache$ = new ReplaySubject<Loadable<InteractionSummary>>(1);
  private _filtersLoading$ = new ReplaySubject<boolean>(1);

  private _lastFilterHash: string;

  public firstDate: string;
  public lastDate: string;

  public from: Date = startOfYear(new Date());
  public to: Date = endOfYear(new Date());
  public dateRange: string;

  public agentQueries: string[] = [];
  public callerQueries: string[] = [];

  public querySearchJoin: QuerySearchJoin = QuerySearchJoin.and;

  public rccRequired = false;
  public rccPresent = false;
  public rccHit: boolean | undefined;

  /**
   * `true` for `!Is Specified` (is not null)
   * `false` for `!Not Specified` (is null)
   */
  public filterSpecificity: FilterSpecificity = {};

  public readonly filtersLoading$ = this._filtersLoading$.asObservable();
  public readonly summary$ = this._summaryCache$.asObservable();
  public readonly filterChanges$ = this._filterChangesLoading$.asObservable();

  public filters: Filters = {};
  public rangeFilters: RangeFilters = {};
  public listFilters: DynamicFilters = {};

  constructor(
    private _http: HttpClient,
    errorService: ErrorService,
    sessionService: SessionService,
    userDataService: UserDataService,
    dictionary: DataDictionaryService
  ) {
    this._filtersLoading$.next(true);
    this._filterChangesLoading$.next({ loading: true });
    this._summaryCache$.next({ loading: true });

    zip(
      _http.get<FnGetFilterLists | FilterError>('fn_get_filter_lists'),
      _http.get<FnCreateSession>('fn_create_session'),
      dictionary.loaded$.pipe(take(1))
    )
      .pipe(
        tap(([filters, userFilters]) => {
          if (isSessionError(userFilters)) {
            throw userFilters.Session_Api_Error;
          }

          if (isFilterError(filters)) {
            throw filters.Filter_Api_Error;
          }

          if (isFilterError(userFilters)) {
            throw userFilters.Filter_Api_Error;
          }
        })
      )
      .subscribe(
        ([filters, userFilters]) => {
          userDataService.setUserData(userFilters[3].user_data);
          sessionService.setSession(userFilters[0].new_session);

          (filters as FnGetFilterLists).forEach((list) => {
            if (
              list.list_name === FilterNames.date_range ||
              list.list_name === FilterNames.text_search_join
            ) {
              return;
            }

            const category: FilterCategory = {};

            list.list_values.forEach((filter) => {
              category[filter] = new SearchFilter(filter, filter);
            });

            this.filters[list.list_name] = category;
          });

          dictionary.dictionary
            .filter((x) => !ignoredFilterNames.includes(x.data_field))
            .forEach((x) => {
              if (
                (x.data_format === 'text' || x.data_format === 'jsonb_mapped_field') &&
                !this.filters[x.data_field]
              ) {
                this.listFilters[x.data_field] = [];
              } else if (
                x.data_format === 'numeric' ||
                x.data_format === 'integer' ||
                x.data_format === 'double precision'
              ) {
                this.rangeFilters[x.data_field] = new FilterRange();
              }
            });

          let summaryResult: Loadable<InteractionSummary>;
          const summary = userFilters[1];

          if (isFilterError(summary)) {
            summaryResult = {
              loading: false,
              error: summary.Filter_Api_Error,
            };
          } else if (isFilterWarning(summary)) {
            summaryResult = {
              loading: false,
              warn: summary.Filter_Api_Warning,
            };
          } else {
            this.firstDate = summary.first_date;
            this.lastDate = summary.last_date;

            summaryResult = {
              loading: false,
              data: summary,
            };
          }

          this.setFilters(userFilters[2]);

          this._lastFilterHash = this.calculateFilterHash();
          this._filtersLoading$.next(false);
          this._summaryCache$.next(summaryResult);
          this._filterChangesLoading$.next({ loading: false });
        },
        (error) => {
          errorService.setError(
            500,
            'There was an error getting your session. Clear your filters and refresh the page to try again.',
            error
          );
          this._filtersLoading$.next(false);
          this._filterChangesLoading$.next({ loading: false, error });
          this._summaryCache$.next({ loading: false, error });
        }
      );

    this._updateFilters$
      .pipe(
        debounceTime(500),
        tap(() => {
          this._filterChangesLoading$.next({ loading: true });
          this._summaryCache$.next({ loading: true });
        }),
        switchMap((shouldSetFilters) => {
          if (shouldSetFilters) {
            return this._http
              .post<SetUserFilterResponse>('fn_set_user_filter', this.getCurrentFiltersForBackend())
              .pipe(
                tap((response) => {
                  if (response?.fn_set_filter === 'User Session Reset') {
                    location.reload();
                  }
                })
              );
          } else {
            return of({});
          }
        }),
        switchMap(() =>
          this._http
            .get<[InteractionSummary, UserFilters] | FilterError | FilterWarning>(
              'fn_get_user_filters'
            )
            .pipe(
              tap((getFiltersResult) => {
                if (isFilterError(getFiltersResult)) {
                  const result = {
                    loading: false,
                    error: getFiltersResult.Filter_Api_Error,
                  };

                  this._summaryCache$.next(result);
                  this._filterChangesLoading$.next(result);
                } else if (isFilterWarning(getFiltersResult)) {
                  const result = {
                    loading: false,
                    warn: getFiltersResult.Filter_Api_Warning,
                  };

                  this._summaryCache$.next(result);
                  this._filterChangesLoading$.next(result);
                } else {
                  this._summaryCache$.next({ loading: false, data: getFiltersResult[0] });
                  this.setFilters(getFiltersResult[1]);
                  this._filterChangesLoading$.next({ loading: false });
                }
              })
            )
        )
      )
      .subscribe(
        () => {
          this._filtersLoading$.next(false);
        },
        (error) => {
          this._filtersLoading$.next(false);
          this._filterChangesLoading$.next({ loading: false, error });
          this._summaryCache$.next({ loading: false, error });
        }
      );
  }

  public totalInFilter(key: string): number {
    return Object.values(this.filters[key]).length;
  }

  public updateFilters(forceUpdate = false): void {
    if (forceUpdate) {
      this._updateFilters$.next(true);
      return;
    }

    const hash = this.calculateFilterHash();

    if (this._lastFilterHash !== hash) {
      this._lastFilterHash = hash;
      this._updateFilters$.next(true);
    }
  }

  public reloadUserSessionFromBackend(): void {
    this._filtersLoading$.next(true);
    this.deselectAllFilters();
    this._updateFilters$.next();
  }

  public clearFilters(): void {
    this.resetFields();
    this.deselectAllFilters();
    this.updateFilters();
  }

  public getCurrentFiltersForBackend(): UserFilters {
    const currentFilters: FilterNameValue[] = [
      {
        filter_name: FilterNames.date_from,
        filter_value: formatISO(this.from, { representation: 'date' }),
      },
      {
        filter_name: FilterNames.date_to,
        filter_value: formatISO(this.to, { representation: 'date' }),
      },
      {
        filter_name: FilterNames.date_range,
        filter_value: this.dateRange,
      },
      ...this.agentQueries.map(
        (x) => ({ filter_name: FilterNames.agent_tsvector, filter_value: x } as FilterNameValue)
      ),
      ...this.callerQueries.map(
        (x) => ({ filter_name: FilterNames.caller_tsvector, filter_value: x } as FilterNameValue)
      ),
    ];

    if (this.rccRequired) {
      currentFilters.push({
        filter_name: FilterNames.rcc_required,
        filter_value: '1',
      });
    }

    if (this.rccPresent) {
      currentFilters.push({
        filter_name: FilterNames.rcc_present,
        filter_value: '1',
      });
    }

    if (this.rccHit === true) {
      currentFilters.push({
        filter_name: FilterNames.rcc_hit,
        filter_value: '1',
      });
    } else if (this.rccHit === false) {
      currentFilters.push({
        filter_name: FilterNames.rcc_miss,
        filter_value: '1',
      });
    }

    if (this.agentQueries.length > 0 && this.callerQueries.length > 0) {
      currentFilters.push({
        filter_name: FilterNames.text_search_join,
        filter_value: this.querySearchJoin,
      });
    }

    Object.keys(this.listFilters).forEach((filter: FilterNames) => {
      const values = this.listFilters[filter];

      currentFilters.push(...values.map((value) => ({ filter_name: filter, filter_value: value })));
    });

    Object.keys(this.filters).forEach((c) => {
      const values = Object.values(this.filters[c as FilterNames])
        .filter((x) => x.selected)
        .map((x) => x.key);

      currentFilters.push(
        ...values.map(
          (value) =>
            ({
              filter_name: c,
              filter_value: value,
            } as FilterNameValue)
        )
      );
    });

    Object.keys(this.rangeFilters)
      .filter((filter: FilterNames) => this.rangeFilters[filter].hasValue)
      .forEach((filter: FilterNames) => {
        const range = this.rangeFilters[filter];

        if (range.from) {
          currentFilters.push({
            filter_name: (filter + '_from') as FilterNames,
            filter_value: range.from.toString(),
          });
        }

        if (range.to) {
          currentFilters.push({
            filter_name: (filter + '_to') as FilterNames,
            filter_value: range.to.toString(),
          });
        }
      });

    Object.keys(this.filterSpecificity).forEach((s) => {
      if (this.filterSpecificity[s]) {
        currentFilters.push({
          filter_name: s as FilterNames,
          filter_value: '!Is Specified',
        });
      } else {
        currentFilters.push({
          filter_name: s as FilterNames,
          filter_value: '!Not Specified',
        });
      }
    });

    return { user_filters: currentFilters };
  }

  public setFilter(filterName: FilterNames, value: string, toggleSelection = false): void {
    if (this.filters[filterName] && this.filters[filterName][value]) {
      this.filters[filterName][value].selected = toggleSelection
        ? !this.filters[filterName][value].selected
        : true;
      return;
    }

    if (this.listFilters[filterName]) {
      this.listFilters[filterName].push(value);
      return;
    }

    throw new Error(`Tried to set a filter '${filterName}' to value '${value}' that isn't known`);
  }

  private calculateFilterHash(): string {
    // calculate a hash for the state of the filters, don't update filters if they are the same!
    return Base64.stringify(
      md5(
        JSON.stringify(
          Object.keys(this)
            .filter((x) => !x.startsWith('_') && !x.endsWith('$') && typeof this[x] !== 'function')
            .map((x) => this[x])
        )
      )
    );
  }

  private resetFields(): void {
    Object.values(this.rangeFilters).forEach((range) => range.reset());
    Object.values(this.listFilters).forEach((filter) => filter.splice(0));

    this.agentQueries.splice(0);
    this.callerQueries.splice(0);
    this.querySearchJoin = QuerySearchJoin.and;

    this.rccRequired = false;
    this.rccPresent = false;
    this.rccHit = undefined;

    this.filterSpecificity = {};
  }

  private deselectAllFilters(): void {
    Object.values(this.filters).forEach((filterGroup) => {
      Object.values(filterGroup).forEach((filter) => {
        filter.selected = false;
      });
    });
  }

  private setFilters(filters: UserFilters): void {
    this.resetFields();

    filters.user_filters.forEach((userFilter) => {
      if (!userFilter.filter_value) {
        return;
      }

      if (userFilter.filter_name === FilterNames.date_from) {
        this.from = parseISO(userFilter.filter_value);
        return;
      }

      if (userFilter.filter_name === FilterNames.date_to) {
        this.to = parseISO(userFilter.filter_value);
        return;
      }

      if (userFilter.filter_name === FilterNames.date_range) {
        this.dateRange = userFilter.filter_value;
        return;
      }

      if (userFilter.filter_value === '!Not Specified') {
        this.filterSpecificity[userFilter.filter_name] = false;
        return;
      }

      if (userFilter.filter_value === '!Is Specified') {
        this.filterSpecificity[userFilter.filter_name] = true;
        return;
      }

      if (userFilter.filter_name === FilterNames.agent_tsvector) {
        this.agentQueries.push(userFilter.filter_value);
        return;
      }

      if (userFilter.filter_name === FilterNames.caller_tsvector) {
        this.callerQueries.push(userFilter.filter_value);
        return;
      }

      if (userFilter.filter_name === FilterNames.text_search_join) {
        this.querySearchJoin = userFilter.filter_value as QuerySearchJoin;
        return;
      }

      if (userFilter.filter_name === FilterNames.rcc_required && userFilter.filter_value === '1') {
        this.rccRequired = true;
        return;
      }

      if (userFilter.filter_name === FilterNames.rcc_present && userFilter.filter_value === '1') {
        this.rccPresent = true;
        return;
      }

      if (userFilter.filter_name === FilterNames.rcc_hit && userFilter.filter_value === '1') {
        this.rccHit = true;
        return;
      }

      if (userFilter.filter_name === FilterNames.rcc_miss && userFilter.filter_value === '1') {
        this.rccHit = false;
        return;
      }

      if (this.listFilters[userFilter.filter_name]) {
        this.listFilters[userFilter.filter_name].push(userFilter.filter_value);
        return;
      }

      if (
        this.filters[userFilter.filter_name] &&
        this.filters[userFilter.filter_name][userFilter.filter_value]
      ) {
        this.filters[userFilter.filter_name][userFilter.filter_value].selected = true;
        return;
      }

      const fromFilterName = userFilter.filter_name.slice(0, -'_from'.length) as FilterNames;
      const toFilterName = userFilter.filter_name.slice(0, -'_to'.length) as FilterNames;

      if (this.rangeFilters[fromFilterName]) {
        this.rangeFilters[fromFilterName].from = +userFilter.filter_value;
        return;
      }

      if (this.rangeFilters[toFilterName]) {
        this.rangeFilters[toFilterName].to = +userFilter.filter_value;
        return;
      }

      console.warn(
        'filter was not found',
        userFilter,
        this.filters[userFilter.filter_name],
        filters
      );
    });
  }
}
