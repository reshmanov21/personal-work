import { Injectable } from '@angular/core';
import { ReplaySubject, zip, Subject, of } from 'rxjs';
import { SearchFilter } from '../models/search-filter';
import { HttpClient } from '@angular/common/http';
import { Filters, DynamicFilters } from '../models/filters';
import { debounceTime, tap, switchMap } from 'rxjs/operators';
import { FilterCategory } from '../models/filter-category';
import { FilterSpecificity } from '../models/filter-specificity';
import { InteractionSummary } from '../models/interaction-summary';
import { Loading, Loadable } from '../models/loading';
import { SessionService } from './session.service';

import { UserData } from '../models/user-data';
import { UserDataService } from './user-data.service';

import { startOfYear, endOfYear, formatISO, parseISO } from 'date-fns';
import { FilterRange } from '../models/filter-range';
import { FilterNames } from './data-dictionary.service';
import { QuerySearchJoin } from '../models/query-search-join';
import { ErrorService } from './error.service';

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

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  private _updateFilters$ = new Subject<boolean>();
  private _filterChangesLoading$ = new ReplaySubject<Loading>(1);
  private _summaryCache$ = new ReplaySubject<Loadable<InteractionSummary>>(1);
  private _filtersLoading$ = new ReplaySubject<boolean>(1);

  public firstDate: string;
  public lastDate: string;

  public from: Date = startOfYear(new Date());
  public to: Date = endOfYear(new Date());
  public dateRange: string;

  public agentQueries: string[] = [];
  public callerQueries: string[] = [];

  public querySearchJoin: QuerySearchJoin = QuerySearchJoin.and;

  public duration = new FilterRange();
  public sentiment = new FilterRange();
  public transferCount = new FilterRange();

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
  public dyanamicFilters: DynamicFilters = {
    customer_number: [],
    call_ani: [],
    call_dnis: [],
    call_cti_id: [],
    call_xucid: [],
    call_recording_id: [],
  };

  constructor(
    private http: HttpClient,
    errorService: ErrorService,
    sessionService: SessionService,
    userDataService: UserDataService
  ) {
    this._filtersLoading$.next(true);
    this._filterChangesLoading$.next({ loading: true });
    this._summaryCache$.next({ loading: true });

    zip(
      http.get<FnGetFilterLists | FilterError>('fn_get_filter_lists'),
      http.get<FnCreateSession>('fn_create_session')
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
            return this.http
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
          this.http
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

  public updateFilters(): void {
    this._updateFilters$.next(true);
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
    const currentFilters: UserFilters = {
      user_filters: [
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
        {
          filter_name: FilterNames.rcc_required,
          filter_value: this.rccRequired ? '1' : null,
        },
        {
          filter_name: FilterNames.rcc_present,
          filter_value: this.rccPresent ? '1' : null,
        },
        {
          filter_name: FilterNames.rcc_hit,
          filter_value: this.rccHit === true ? '1' : null,
        },
        {
          filter_name: FilterNames.rcc_miss,
          filter_value: this.rccHit === false ? '1' : null,
        },
        {
          filter_name: FilterNames.duration_from,
          filter_value: this.duration.from?.toString() ?? null,
        },
        {
          filter_name: FilterNames.duration_to,
          filter_value: this.duration.to?.toString() ?? null,
        },
        {
          filter_name: FilterNames.sentiment_from,
          filter_value: this.sentiment.from?.toString() ?? null,
        },
        {
          filter_name: FilterNames.sentiment_to,
          filter_value: this.sentiment.to?.toString() ?? null,
        },
        {
          filter_name: FilterNames.transfer_count_from,
          filter_value: this.transferCount.from?.toString() ?? null,
        },
        {
          filter_name: FilterNames.transfer_count_to,
          filter_value: this.transferCount.to?.toString() ?? null,
        },
      ],
    };

    if (this.agentQueries.length > 0 && this.callerQueries.length > 0) {
      currentFilters.user_filters.push({
        filter_name: FilterNames.text_search_join,
        filter_value: this.querySearchJoin,
      });
    }

    Object.keys(this.dyanamicFilters).forEach((df: FilterNames) => {
      const values = this.dyanamicFilters[df];

      currentFilters.user_filters.push(
        ...values.map((value) => ({ filter_name: df, filter_value: value }))
      );
    });

    Object.keys(this.filters).forEach((c) => {
      const values = Object.values(this.filters[c as FilterNames])
        .filter((x) => x.selected)
        .map((x) => x.key);

      currentFilters.user_filters.push(
        ...values.map(
          (value) =>
            ({
              filter_name: c,
              filter_value: value,
            } as FilterNameValue)
        )
      );
    });

    Object.keys(this.filterSpecificity).forEach((s) => {
      if (this.filterSpecificity[s]) {
        currentFilters.user_filters.push({
          filter_name: s as FilterNames,
          filter_value: '!Is Specified',
        });
      } else {
        currentFilters.user_filters.push({
          filter_name: s as FilterNames,
          filter_value: '!Not Specified',
        });
      }
    });

    return currentFilters;
  }

  public setFilter(filterName: FilterNames, value: string, toggleSelection = false): void {
    if (this.filters[filterName] && this.filters[filterName][value]) {
      this.filters[filterName][value].selected = toggleSelection
        ? !this.filters[filterName][value].selected
        : true;
      return;
    }

    if (this.dyanamicFilters[filterName]) {
      this.dyanamicFilters[filterName].push(value);
      return;
    }

    throw new Error(`Tried to set a filter '${filterName}' to value '${value}' that isn't known`);
  }

  private resetFields(): void {
    this.duration.reset();
    this.sentiment.reset();
    this.transferCount.reset();

    this.agentQueries.splice(0);
    this.callerQueries.splice(0);
    this.querySearchJoin = QuerySearchJoin.and;

    this.rccRequired = false;
    this.rccPresent = false;
    this.rccHit = undefined;

    this.filterSpecificity = {};

    Object.values(this.dyanamicFilters).forEach((array) => array.splice(0));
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

      if (userFilter.filter_name === FilterNames.duration_from) {
        this.duration.from = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === FilterNames.duration_to) {
        this.duration.to = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === FilterNames.sentiment_from) {
        this.sentiment.from = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === FilterNames.sentiment_to) {
        this.sentiment.to = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === FilterNames.transfer_count_from) {
        this.transferCount.from = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === FilterNames.transfer_count_to) {
        this.transferCount.to = +userFilter.filter_value;
        return;
      }

      if (this.dyanamicFilters[userFilter.filter_name]) {
        this.dyanamicFilters[userFilter.filter_name].push(userFilter.filter_value);
        return;
      }

      if (this.filters[userFilter.filter_name][userFilter.filter_value]) {
        this.filters[userFilter.filter_name][userFilter.filter_value].selected = true;
      } else {
        console.warn(
          'filter was not found',
          userFilter,
          this.filters[userFilter.filter_name],
          filters
        );
      }
    });
  }
}
