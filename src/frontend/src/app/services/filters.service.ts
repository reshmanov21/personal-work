import { Injectable } from '@angular/core';
import { ReplaySubject, zip, Subject, of } from 'rxjs';
import { ValueListItem } from '../models/value-list-item';
import { HttpClient } from '@angular/common/http';
import {
  Filter,
  ValueListFilter,
  RangeFilter,
  ListFilter,
  RccFilter,
  DateFilter,
  TranscriptFilter,
} from '../models/filters';
import { debounceTime, tap, switchMap, take, catchError } from 'rxjs/operators';
import { InteractionSummary } from '../models/interaction-summary';
import { Loading, Loadable } from '../models/loading';
import { SessionService } from './session.service';

import { UserData } from '../models/user-data';
import { UserDataService } from './user-data.service';

import { endOfYear, formatISO, parseISO } from 'date-fns';
import { DataDictionaryService, FilterNames } from './data-dictionary.service';
import { QuerySearchJoin } from '../models/query-search-join';
import { ErrorService } from './error.service';
import { DurationToTimePipe } from '../pipes/duration-to-time.pipe';
import { Group, groupByArray } from '../models/group-by-array';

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
  filter_name: string;
  filter_value: string | null;
}

export type FnGetFilterLists = ListNameValue[];

const NEW_SESSION_RESPONSE = 0;
const INTERACTION_SUMMARY = 1;
const USER_FILTERS = 2;
const USER_DATA = 3;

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
  FilterNames.agent_tsvector,
  FilterNames.caller_tsvector,
  FilterNames.text_search_join,
  FilterNames.rcc_hit,
  FilterNames.rcc_miss,
  FilterNames.rcc_present,
  FilterNames.rcc_required,
];

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  private _updateFilters$ = new Subject<boolean>();
  private _filterChangesLoading$ = new ReplaySubject<Loading>(1);
  private _summaryCache$ = new ReplaySubject<Loadable<InteractionSummary>>(1);
  private _filtersLoading$ = new ReplaySubject<boolean>(1);
  private _timePipe = new DurationToTimePipe();

  private _requireUpdate = false;

  public firstDate: string;
  public lastDate: string;

  public readonly filtersLoading$ = this._filtersLoading$.asObservable();
  public readonly summary$ = this._summaryCache$.asObservable();
  public readonly filterChanges$ = this._filterChangesLoading$.asObservable();

  public readonly filters: Filter[] = [];
  public readonly dateFilter = new DateFilter(this);
  public readonly transcriptFilter = new TranscriptFilter(this);

  public groupedFilters: Group<Filter>[];

  constructor(
    private _http: HttpClient,
    errorService: ErrorService,
    sessionService: SessionService,
    private userDataService: UserDataService,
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
        tap(([filters, createSession]) => {
          if (isSessionError(createSession)) {
            throw createSession.Session_Api_Error;
          }

          if (isFilterError(filters)) {
            throw filters.Filter_Api_Error;
          }

          if (isFilterError(createSession)) {
            throw createSession.Filter_Api_Error;
          }
        })
      )
      .subscribe(
        ([filters, createSession]) => {
          userDataService.setUserData(createSession[USER_DATA].user_data);
          sessionService.setSession(createSession[NEW_SESSION_RESPONSE].new_session);

          for (const dictionaryItem of dictionary.dictionary.filter(
            (x) => !ignoredFilterNames.includes(x.data_field)
          )) {
            if (dictionaryItem.data_field === FilterNames.call_recording_date) {
              this.dateFilter.dictionary = dictionaryItem;
              continue;
            }

            if (dictionaryItem.list_has_values === 'Y' && dictionaryItem.list_filter_name) {
              const searchFilterItems = (filters as FnGetFilterLists)
                .find((x) => x.list_name === dictionaryItem.list_filter_name)
                .list_values.map((item) => new ValueListItem(item));

              // Specially handle rccs...
              if (dictionaryItem.data_field === FilterNames.rcc_name) {
                this.filters.push(new RccFilter(this, dictionaryItem, searchFilterItems));
                continue;
              }

              this.filters.push(new ValueListFilter(this, dictionaryItem, searchFilterItems));
            } else if (dictionaryItem.min_range_filter && dictionaryItem.max_range_filter) {
              if (dictionaryItem.data_field === FilterNames.call_recording_duration_secs) {
                this.filters.push(
                  new RangeFilter(
                    this,
                    dictionaryItem,
                    undefined,
                    undefined,
                    'seconds',
                    's',
                    (duration) => this._timePipe.transform(duration)
                  )
                );
                continue;
              }

              this.filters.push(new RangeFilter(this, dictionaryItem));
            } else if (dictionaryItem.list_filter_name) {
              this.filters.push(new ListFilter(this, dictionaryItem, []));
            }
          }

          this.groupedFilters = groupByArray(
            this.filters,
            (filter) => filter.dictionary.control_group
          );

          for (const group of this.groupedFilters) {
            group.values.sort((a, b) => a.dictionary.sort_order - b.dictionary.sort_order);
          }

          let summaryResult: Loadable<InteractionSummary>;
          const summary = createSession[INTERACTION_SUMMARY];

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

          this.setFilters(createSession[USER_FILTERS]);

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
        tap(() => (this._requireUpdate = false)),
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
        ),
        catchError((error) => {
          console.error('there was an error updating filters', error);

          this._filterChangesLoading$.next({ loading: false, error });
          this._summaryCache$.next({ loading: false, error });

          return of(undefined);
        })
      )
      .subscribe(() => {
        this._filtersLoading$.next(false);
      });
  }

  public setFilter(filterName: FilterNames, value: string, toggleSelection = false): void {
    const filter = this.filters.find((x) => x.dictionary.data_field === filterName);

    if (filter instanceof ListFilter) {
      filter.list.push(value);
      this.markChanged();
      return;
    }

    if (filter instanceof ValueListFilter) {
      const valueListItem = filter.list.find((x) => x.name === value);

      if (valueListItem) {
        valueListItem.selected = toggleSelection ? !valueListItem.selected : true;
        this.markChanged();
        return;
      }
    }

    throw new Error(`Tried to set a filter '${filterName}' to value '${value}' that isn't known`);
  }

  public markChanged(): void {
    this._requireUpdate = true;
  }

  public updateFilters(): void {
    if (this._requireUpdate) {
      this._requireUpdate = false;
      this.userDataService.interactionPage = undefined;
      this._updateFilters$.next(true);
    }
  }

  public reloadUserSessionFromBackend(): void {
    this._filtersLoading$.next(true);

    this.dateFilter.reset();
    this.resetAllFilters();
    this.destroyAllFilters();

    this._updateFilters$.next(false);
  }

  public clearFilters(): void {
    this.resetAllFilters();
    this.destroyAllFilters();
    this.updateFilters();
  }

  public getCurrentFiltersForBackend(): UserFilters {
    const currentFilters: FilterNameValue[] = [];

    currentFilters.push(
      {
        filter_name: this.dateFilter.dictionary.min_range_filter,
        filter_value: formatISO(this.dateFilter.from, { representation: 'date' }),
      },
      {
        filter_name: this.dateFilter.dictionary.max_range_filter,
        filter_value: formatISO(this.dateFilter.to, { representation: 'date' }),
      },
      {
        filter_name: this.dateFilter.dictionary.list_filter_name,
        filter_value: this.dateFilter.dateRange,
      }
    );

    currentFilters.push(
      ...this.transcriptFilter.agentQueries.map(
        (x) => ({ filter_name: FilterNames.agent_tsvector, filter_value: x } as FilterNameValue)
      ),
      ...this.transcriptFilter.callerQueries.map(
        (x) => ({ filter_name: FilterNames.caller_tsvector, filter_value: x } as FilterNameValue)
      )
    );

    if (
      this.transcriptFilter.agentQueries.length > 0 &&
      this.transcriptFilter.callerQueries.length > 0
    ) {
      currentFilters.push({
        filter_name: FilterNames.text_search_join,
        filter_value: this.transcriptFilter.querySearchJoin,
      });
    }

    for (const filter of this.filters) {
      if (filter.isSpecifiable && filter.isSpecified !== undefined) {
        currentFilters.push({
          filter_name: filter.dictionary.list_filter_name || filter.dictionary.data_field,
          filter_value: filter.isSpecified ? '!Is Specified' : '!Not Specified',
        });
      }

      if (filter instanceof ListFilter) {
        currentFilters.push(
          ...filter.list.map((value) => ({
            filter_name: filter.dictionary.list_filter_name,
            filter_value: value,
          }))
        );
      } else if (filter instanceof ValueListFilter) {
        currentFilters.push(
          ...filter.list
            .filter((x) => x.selected)
            .map(
              (value) =>
                ({
                  filter_name: filter.dictionary.list_filter_name,
                  filter_value: value.name,
                } as FilterNameValue)
            )
        );

        if (filter instanceof RccFilter) {
          if (filter.rccRequired) {
            currentFilters.push({
              filter_name: FilterNames.rcc_required,
              filter_value: '1',
            });
          }

          if (filter.rccPresent) {
            currentFilters.push({
              filter_name: FilterNames.rcc_present,
              filter_value: '1',
            });
          }

          if (filter.rccHit === true) {
            currentFilters.push({
              filter_name: FilterNames.rcc_hit,
              filter_value: '1',
            });
          } else if (filter.rccHit === false) {
            currentFilters.push({
              filter_name: FilterNames.rcc_miss,
              filter_value: '1',
            });
          }
        }
      } else if (filter instanceof RangeFilter) {
        if (filter.min) {
          currentFilters.push({
            filter_name: filter.dictionary.min_range_filter,
            filter_value: filter.min.toString(),
          });
        }

        if (filter.max) {
          currentFilters.push({
            filter_name: filter.dictionary.max_range_filter,
            filter_value: filter.max.toString(),
          });
        }
      }
    }

    return { user_filters: currentFilters };
  }

  private resetAllFilters(): void {
    this.transcriptFilter.reset();

    for (const filter of this.filters) {
      filter.reset();
    }
  }

  private destroyAllFilters(): void {
    for (const filter of this.filters) {
      filter.destroyComponentInstance();
    }
  }

  private setFilters(filters: UserFilters): void {
    this.resetAllFilters();
    this._requireUpdate = false;

    const rccFilter = this.filters.find((x) => x instanceof RccFilter) as RccFilter;

    for (const userFilter of filters.user_filters) {
      if (!userFilter.filter_value) {
        continue;
      }

      if (userFilter.filter_name === FilterNames.date_from) {
        this.dateFilter.from = parseISO(userFilter.filter_value);
        continue;
      }

      if (userFilter.filter_name === FilterNames.date_to) {
        this.dateFilter.to = parseISO(userFilter.filter_value);
        continue;
      }

      if (userFilter.filter_name === FilterNames.date_range) {
        this.dateFilter.dateRange = userFilter.filter_value;
        continue;
      }

      if (userFilter.filter_name === FilterNames.agent_tsvector) {
        this.transcriptFilter.agentQueries.push(userFilter.filter_value);
        continue;
      }

      if (userFilter.filter_name === FilterNames.caller_tsvector) {
        this.transcriptFilter.callerQueries.push(userFilter.filter_value);
        continue;
      }

      if (userFilter.filter_name === FilterNames.text_search_join) {
        this.transcriptFilter.querySearchJoin = userFilter.filter_value as QuerySearchJoin;
        continue;
      }

      if (userFilter.filter_name === FilterNames.rcc_required && userFilter.filter_value === '1') {
        rccFilter.rccRequired = true;
        continue;
      }

      if (userFilter.filter_name === FilterNames.rcc_present && userFilter.filter_value === '1') {
        rccFilter.rccPresent = true;
        continue;
      }

      if (userFilter.filter_name === FilterNames.rcc_hit && userFilter.filter_value === '1') {
        rccFilter.rccHit = true;
        continue;
      }

      if (userFilter.filter_name === FilterNames.rcc_miss && userFilter.filter_value === '1') {
        rccFilter.rccHit = false;
        continue;
      }

      const filter = this.filters.find(
        (x) =>
          x.dictionary.data_field === userFilter.filter_name ||
          x.dictionary.min_range_filter === userFilter.filter_name ||
          x.dictionary.max_range_filter === userFilter.filter_name
      );

      if (userFilter.filter_value === '!Not Specified') {
        filter.isSpecified = false;
        continue;
      }

      if (userFilter.filter_value === '!Is Specified') {
        filter.isSpecified = true;
        continue;
      }

      if (filter instanceof ListFilter) {
        filter.list.push(userFilter.filter_value);
        continue;
      }

      if (filter instanceof ValueListFilter) {
        const valueListItem = filter.list.find((x) => x.name === userFilter.filter_value);

        if (valueListItem) {
          valueListItem.selected = true;
        } else {
          console.warn('value list item filter was not found', userFilter);
        }

        continue;
      }

      if (filter instanceof RangeFilter) {
        if (filter.dictionary.min_range_filter === userFilter.filter_name) {
          filter.min = +userFilter.filter_value;
        } else if (filter.dictionary.max_range_filter === userFilter.filter_name) {
          filter.max = +userFilter.filter_value;
        }

        continue;
      }

      console.warn('filter was not found', userFilter);
    }

    for (const filter of this.filters) {
      filter.update();
    }
  }
}
