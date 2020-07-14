import { Injectable } from '@angular/core';
import { ReplaySubject, zip, Observable, Subject, of, iif, EMPTY } from 'rxjs';
import { SearchFilter, TranscriptSearchFilter } from '../models/search-filter';
import { HttpClient } from '@angular/common/http';
import { Filters } from '../models/filters';
import { map, debounceTime, catchError, tap, switchMap } from 'rxjs/operators';
import { FilterCategory } from '../models/filter-category';
import { InteractionSummary } from '../models/interaction-summary';
import { Loading, Loadable } from '../models/loading';
import { ApiResult } from '../models/api-results';
import { SessionService } from './session.service';

import { UserData } from '../models/user-data';
import { UserDataService } from './user-data.service';

import { startOfYear, endOfYear, formatISO, parseISO } from 'date-fns';

export type FilterNames =
  | 'date_from'
  | 'date_to'
  | 'call_recording_id'
  | 'call_ani'
  | 'call_dnis'
  | 'call_cti_id'
  | 'call_day_of_week'
  | 'agent_name'
  | 'call_supervisor'
  | 'call_direction'
  | 'call_queue'
  | 'call_site'
  | 'call_group'
  | 'call_market'
  | 'call_xucid'
  | 'customer_number'
  | 'customer_state'
  | 'customer_region'
  | 'business_line'
  | 'call_motive_a'
  | 'call_motive_b'
  | 'agent_tsvector'
  | 'caller_tsvector'
  | 'rcc_name'
  | 'rcc_required'
  | 'rcc_present'
  | 'rcc_hit'
  | 'rcc_miss'
  | 'duration_from'
  | 'duration_to'
  | 'sentiment_from'
  | 'sentiment_to'
  | 'transfer_count_from'
  | 'transfer_count_to'
  | 'from_queue'
  | 'to_queue'
  | 'interaction_type';

export const filterNameMapping: {
  [key: string]: string;
} = {
  agent_name: 'Agent Name',
  business_line: 'Business Line',
  call_day_of_week: 'Day of Week',
  call_direction: 'Call Direction',
  call_group: 'Group',
  call_market: 'Market',
  call_motive_a: 'Motive A',
  call_motive_b: 'Motive B',
  call_queue: 'Queue',
  call_site: 'Call Site',
  call_supervisor: 'Supervisor',
  customer_region: 'Region',
  customer_state: 'State',
  rcc_name: 'RCC Name',
  from_queue: 'From Queue',
  to_queue: 'To Queue',
  interaction_type: 'Type',
};

export interface UserFilters {
  user_filters: FilterNameValue[];
}

export interface FilterNameValue {
  filter_name: FilterNames;
  filter_value: string | number | null;
}

export type FnGetFilterLists = ListNameValue[];

export type FnCreateSession = [
  { new_session: string },
  InteractionSummary | FilterError | FilterWarning,
  UserFilters,
  { user_data: UserData }
];

export interface ListNameValue {
  list_name: FilterNames;
  list_values: string[] | null;
}

export interface FilterError {
  Filter_Api_Error: string;
}

export interface FilterWarning {
  Filter_Api_Warning: string;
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
  private _refreshFilters$ = new Subject<boolean>();
  private _filterChangesLoading$ = new ReplaySubject<Loading>(1);
  private _summaryCache$ = new ReplaySubject<Loadable<InteractionSummary>>(1);
  private _filtersLoading$ = new ReplaySubject<boolean>(1);

  public from: Date = startOfYear(new Date());
  public to: Date = endOfYear(new Date());
  public transcriptQueries: TranscriptSearchFilter[] = [];
  public durationFrom: number | undefined;
  public durationTo: number | undefined;
  public sentimentFrom: number | undefined;
  public sentimentTo: number | undefined;
  public transferCountFrom: number | undefined;
  public transferCountTo: number | undefined;

  public rccRequired = false;
  public rccPresent = false;
  public rccHit: boolean | undefined;

  public customerNumbers: string[] = [];
  public callAnis: string[] = [];
  public callDnis: string[] = [];
  public callCtiIds: string[] = [];
  public callXucIds: string[] = [];
  public callRecordingIds: string[] = [];

  public get filtersLoading$(): Observable<boolean> {
    return this._filtersLoading$.asObservable();
  }

  public get summary$(): Observable<Loadable<InteractionSummary>> {
    return this._summaryCache$.asObservable();
  }

  public get queues(): SearchFilter[] {
    if (this.filters.call_queue) {
      return Object.values(this.filters.call_queue);
    }

    return [];
  }

  public get businessLines(): SearchFilter[] {
    if (this.filters.business_line) {
      return Object.values(this.filters.business_line);
    }

    return [];
  }

  public get daysOfTheWeek(): SearchFilter[] {
    if (this.filters.call_day_of_week) {
      return Object.values(this.filters.call_day_of_week);
    }

    return [];
  }

  public get groups(): SearchFilter[] {
    if (this.filters.call_group) {
      return Object.values(this.filters.call_group);
    }

    return [];
  }

  public get supervisors(): SearchFilter[] {
    if (this.filters.call_supervisor) {
      return Object.values(this.filters.call_supervisor);
    }

    return [];
  }

  public get agents(): SearchFilter[] {
    if (this.filters.agent_name) {
      return Object.values(this.filters.agent_name);
    }

    return [];
  }

  public get markets(): SearchFilter[] {
    if (this.filters.call_market) {
      return Object.values(this.filters.call_market);
    }

    return [];
  }

  public get regions(): SearchFilter[] {
    if (this.filters.customer_region) {
      return Object.values(this.filters.customer_region);
    }

    return [];
  }

  public get sites(): SearchFilter[] {
    if (this.filters.call_site) {
      return Object.values(this.filters.call_site);
    }

    return [];
  }

  public get states(): SearchFilter[] {
    if (this.filters.customer_state) {
      return Object.values(this.filters.customer_state);
    }

    return [];
  }

  public get rccs(): SearchFilter[] {
    if (this.filters.rcc_name) {
      return Object.values(this.filters.rcc_name);
    }

    return [];
  }

  public get motivesA(): SearchFilter[] {
    if (this.filters.call_motive_a) {
      return Object.values(this.filters.call_motive_a);
    }

    return [];
  }

  public get motivesB(): SearchFilter[] {
    if (this.filters.call_motive_b) {
      return Object.values(this.filters.call_motive_b);
    }

    return [];
  }

  public get directions(): SearchFilter[] {
    if (this.filters.call_direction) {
      return Object.values(this.filters.call_direction);
    }

    return [];
  }

  public get types(): SearchFilter[] {
    if (this.filters.interaction_type) {
      return Object.values(this.filters.interaction_type);
    }

    return [];
  }

  public filters: Filters = {};

  constructor(
    private http: HttpClient,
    sessionService: SessionService,
    userDataService: UserDataService
  ) {
    this._filtersLoading$.next(true);
    this._filterChangesLoading$.next({ loading: true });
    this._summaryCache$.next({ loading: true });

    zip(
      http.get<FnGetFilterLists>('fn_get_filter_lists'),
      http.get<FnCreateSession>('fn_create_session')
    ).subscribe(
      ([filters, userFilters]) => {
        userDataService.setUserData(userFilters[3].user_data);
        sessionService.setSession(userFilters[0].new_session);

        filters.forEach((list) => {
          const category: FilterCategory = {};

          list.list_values?.forEach((filter) => {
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
        this._filtersLoading$.next(false);
        this._filterChangesLoading$.next({ loading: false, error });
        this._summaryCache$.next({ loading: false, error });
      }
    );

    this._refreshFilters$
      .pipe(
        debounceTime(100),
        tap(() => {
          this._filterChangesLoading$.next({ loading: true });
          this._summaryCache$.next({ loading: true });
        }),
        switchMap((shouldSetFilters) => {
          if (shouldSetFilters) {
            const postBody: UserFilters = {
              user_filters: [
                {
                  filter_name: 'date_from',
                  filter_value: formatISO(this.from, { representation: 'date' }),
                },
                {
                  filter_name: 'date_to',
                  filter_value: formatISO(this.to, { representation: 'date' }),
                },
                { filter_name: 'rcc_required', filter_value: this.rccRequired ? '1' : null },
                { filter_name: 'rcc_present', filter_value: this.rccPresent ? '1' : null },
                { filter_name: 'rcc_hit', filter_value: this.rccHit === true ? '1' : null },
                { filter_name: 'rcc_miss', filter_value: this.rccHit === false ? '1' : null },
                {
                  filter_name: 'duration_from',
                  filter_value: this.durationFrom?.toString() ?? null,
                },
                { filter_name: 'duration_to', filter_value: this.durationTo?.toString() ?? null },
                {
                  filter_name: 'sentiment_from',
                  filter_value: this.sentimentFrom?.toString() ?? null,
                },
                { filter_name: 'sentiment_to', filter_value: this.sentimentTo?.toString() ?? null },
                {
                  filter_name: 'transfer_count_from',
                  filter_value: this.transferCountFrom?.toString() ?? null,
                },
                {
                  filter_name: 'transfer_count_to',
                  filter_value: this.transferCountTo?.toString() ?? null,
                },
                ...this.customerNumbers.map(
                  (x) => ({ filter_name: 'customer_number', filter_value: x } as FilterNameValue)
                ),
                ...this.callAnis.map(
                  (x) => ({ filter_name: 'call_ani', filter_value: x } as FilterNameValue)
                ),
                ...this.callDnis.map(
                  (x) => ({ filter_name: 'call_dnis', filter_value: x } as FilterNameValue)
                ),
                ...this.callCtiIds.map(
                  (x) => ({ filter_name: 'call_cti_id', filter_value: x } as FilterNameValue)
                ),
                ...this.callXucIds.map(
                  (x) => ({ filter_name: 'call_xucid', filter_value: x } as FilterNameValue)
                ),
                ...this.callRecordingIds.map(
                  (x) => ({ filter_name: 'call_recording_id', filter_value: x } as FilterNameValue)
                ),
              ],
            };

            // Grab all the agent and either transcripts and add them as agent_tsvectors
            postBody.user_filters.push(
              ...this.transcriptQueries
                .filter((x) => x.searchPersonType === 'agent' || x.searchPersonType === 'either')
                .map(
                  (query) =>
                    ({ filter_name: 'agent_tsvector', filter_value: query.key } as FilterNameValue)
                )
            );

            // Grab all the customer and either transcripts and add them as caller_tsvectors
            postBody.user_filters.push(
              ...this.transcriptQueries
                .filter((x) => x.searchPersonType === 'customer' || x.searchPersonType === 'either')
                .map(
                  (query) =>
                    ({ filter_name: 'caller_tsvector', filter_value: query.key } as FilterNameValue)
                )
            );

            Object.keys(this.filters).forEach((c) => {
              const values = Object.values(this.filters[c])
                .filter((x) => x.selected)
                .map((x) => x.key);

              postBody.user_filters.push(
                ...values.map(
                  (value) =>
                    ({
                      filter_name: c,
                      filter_value: value,
                    } as FilterNameValue)
                )
              );
            });

            return this.http.post('fn_set_user_filter', postBody);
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

  public getFilterChanges(): Observable<Loading> {
    return this._filterChangesLoading$.asObservable();
  }

  public updateFilters(): void {
    this._refreshFilters$.next(true);
  }

  public refreshFilters(): void {
    this._filtersLoading$.next(true);
    this._refreshFilters$.next();
  }

  public clearFilters(): void {
    this.resetFields();

    Object.values(this.filters).forEach((filterGroup) => {
      Object.values(filterGroup).forEach((filter) => {
        filter.selected = false;
      });
    });

    this.updateFilters();
  }

  private resetFields(): void {
    this.durationFrom = undefined;
    this.durationTo = undefined;
    this.sentimentFrom = undefined;
    this.sentimentTo = undefined;
    this.transferCountFrom = undefined;
    this.transferCountTo = undefined;

    this.rccRequired = false;
    this.rccPresent = false;
    this.rccHit = undefined;

    this.transcriptQueries = [];
    this.customerNumbers = [];
    this.callAnis = [];
    this.callDnis = [];
    this.callCtiIds = [];
    this.callXucIds = [];
    this.callRecordingIds = [];
  }

  private setFilters(filters: UserFilters): void {
    this.resetFields();

    filters.user_filters.forEach((userFilter) => {
      if (!userFilter.filter_value) {
        return;
      }

      if (userFilter.filter_name === 'date_from') {
        this.from = parseISO(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === 'date_to') {
        this.to = parseISO(userFilter.filter_value as string);
        return;
      }

      // Ensure that any words already appearing in a vector set is set to `either` instead of adding it twice.
      if (
        (userFilter.filter_name === 'agent_tsvector' ||
          userFilter.filter_name === 'caller_tsvector') &&
        this.transcriptQueries.some((q) => q.key === userFilter.filter_value)
      ) {
        this.transcriptQueries.find((q) => q.key === userFilter.filter_value).searchPersonType =
          'either';
        return;
      } else if (userFilter.filter_name === 'agent_tsvector') {
        this.transcriptQueries.push(
          new TranscriptSearchFilter(userFilter.filter_value as string, 'agent', 'any')
        );
        return;
      } else if (userFilter.filter_name === 'caller_tsvector') {
        this.transcriptQueries.push(
          new TranscriptSearchFilter(userFilter.filter_value as string, 'customer', 'any')
        );
        return;
      }

      if (userFilter.filter_name === 'rcc_required' && userFilter.filter_value === '1') {
        this.rccRequired = true;
        return;
      }

      if (userFilter.filter_name === 'rcc_present' && userFilter.filter_value === '1') {
        this.rccPresent = true;
        return;
      }

      if (userFilter.filter_name === 'rcc_hit' && userFilter.filter_value === '1') {
        this.rccHit = true;
        return;
      }

      if (userFilter.filter_name === 'rcc_miss' && userFilter.filter_value === '1') {
        this.rccHit = false;
        return;
      }

      if (userFilter.filter_name === 'duration_from') {
        this.durationFrom = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === 'duration_to') {
        this.durationTo = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === 'sentiment_from') {
        this.sentimentFrom = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === 'sentiment_to') {
        this.sentimentTo = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === 'transfer_count_from') {
        this.transferCountFrom = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === 'transfer_count_to') {
        this.transferCountTo = +userFilter.filter_value;
        return;
      }

      if (userFilter.filter_name === 'customer_number') {
        this.customerNumbers.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === 'call_ani') {
        this.callAnis.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === 'call_dnis') {
        this.callDnis.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === 'call_cti_id') {
        this.callCtiIds.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === 'call_xucid') {
        this.callXucIds.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === 'call_recording_id') {
        this.callRecordingIds.push(userFilter.filter_value as string);
        return;
      }

      this.filters[userFilter.filter_name][userFilter.filter_value].selected = true;
    });
  }
}
