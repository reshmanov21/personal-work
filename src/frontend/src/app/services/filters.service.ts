import { Injectable } from '@angular/core';
import { ReplaySubject, zip, Observable, Subject, of } from 'rxjs';
import { SearchFilter, TranscriptSearchFilter } from '../models/search-filter';
import { HttpClient } from '@angular/common/http';
import { Filters } from '../models/filters';
import { map, debounceTime, catchError, tap, switchMap } from 'rxjs/operators';
import { FilterCategory } from '../models/filter-category';
import { InteractionSummary } from '../models/interaction-summary';
import { Loading } from '../models/loading';
import { ApiResult } from '../models/api-results';
import { IGNORE_SESSION_HEADERS } from '../auth.interceptor';
import { SessionService } from './session.service';

import moment, { Moment } from 'moment';
import { UserData } from '../models/user-data';
import { UserDataService } from './user-data.service';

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

export interface FnGetFilterLists {
  fn_get_filter_lists: ListNameValue[];
}

export interface FnCreateSession {
  fn_create_session: [
    { new_session: string },
    InteractionSummary | FilterError | FilterWarning,
    UserFilters,
    { user_data: UserData }
  ];
}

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
  private _refresh$ = new Subject();
  private _cache$ = new ReplaySubject<Loading>(1);
  private _summaryCache$ = new ReplaySubject<ApiResult<InteractionSummary>>(1);
  private _loading$ = new ReplaySubject<boolean>(1);

  public from: Moment = moment().add(-1, 'week');
  public to: Moment = moment().add(1, 'day');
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
    return this._loading$.asObservable();
  }

  public get summary$(): Observable<ApiResult<InteractionSummary>> {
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
    this._loading$.next(true);
    this._cache$.next({ loading: true });
    this._summaryCache$.next({ loading: true });

    zip(
      http.get<FnGetFilterLists[]>('fn_get_filter_lists', IGNORE_SESSION_HEADERS),
      http.get<FnCreateSession[]>('fn_create_session', IGNORE_SESSION_HEADERS)
    )
      .pipe(
        map(([filters, userFilters]) => ({
          filters: filters[0].fn_get_filter_lists,
          session: userFilters[0].fn_create_session[0].new_session,
          interactionSummary: userFilters[0].fn_create_session[1],
          userFilters: userFilters[0].fn_create_session[2].user_filters,
          userData: userFilters[0].fn_create_session[3].user_data,
        }))
      )
      .subscribe(
        (x) => {
          userDataService.setUserData(x.userData);
          sessionService.setSession(x.session);

          this._loading$.next(false);

          x.filters.forEach((list) => {
            const category: FilterCategory = {};

            list.list_values?.forEach((filter) => {
              category[filter] = new SearchFilter(filter, filter);
            });

            this.filters[list.list_name] = category;
          });

          x.userFilters.forEach((userFilter) => {
            if (!userFilter.filter_value) {
              return;
            }

            if (userFilter.filter_name === 'date_from') {
              this.from = moment(userFilter.filter_value);
              return;
            }

            if (userFilter.filter_name === 'date_to') {
              this.to = moment(userFilter.filter_value);
              return;
            }

            // Ensure that any words already appearing in a vector set is set to `either` instead of adding it twice.
            if (
              (userFilter.filter_name === 'agent_tsvector' ||
                userFilter.filter_name === 'caller_tsvector') &&
              this.transcriptQueries.some((q) => q.key === userFilter.filter_value)
            ) {
              this.transcriptQueries.find(
                (q) => q.key === userFilter.filter_value
              ).searchPersonType = 'either';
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

          this._cache$.next({ loading: false });

          if (isFilterError(x.interactionSummary)) {
            this._summaryCache$.next({
              loading: false,
              error: x.interactionSummary.Filter_Api_Error,
            });
          } else if (isFilterWarning(x.interactionSummary)) {
            this._summaryCache$.next({
              loading: false,
              warn: x.interactionSummary.Filter_Api_Warning,
            });
          } else {
            this._summaryCache$.next({ loading: false, data: x.interactionSummary });
          }
        },
        (error) => {
          this._cache$.next({ loading: false, error });
          this._summaryCache$.next({ loading: false, error });
        }
      );

    this._refresh$
      .pipe(
        debounceTime(100),
        tap(() => {
          this._cache$.next({ loading: true });
          this._summaryCache$.next({ loading: true });
        }),
        map(() => {
          const postBody: UserFilters = {
            user_filters: [
              {
                filter_name: 'date_from',
                filter_value: this.from.format('YYYY-MM-DD'),
              },
              { filter_name: 'date_to', filter_value: this.to.format('YYYY-MM-DD') },
              { filter_name: 'rcc_required', filter_value: this.rccRequired ? '1' : null },
              { filter_name: 'rcc_present', filter_value: this.rccPresent ? '1' : null },
              { filter_name: 'rcc_hit', filter_value: this.rccHit === true ? '1' : null },
              { filter_name: 'rcc_miss', filter_value: this.rccHit === false ? '1' : null },
              { filter_name: 'duration_from', filter_value: this.durationFrom?.toString() ?? null },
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

          return postBody;
        }),
        switchMap((postBody) => this.http.post('fn_set_user_filter', postBody)),
        switchMap(() =>
          this.http.get<
            {
              fn_get_user_filter: [InteractionSummary, UserFilters] | FilterError | FilterWarning;
            }[]
          >('fn_get_user_filters')
        ),
        map((x) => x[0].fn_get_user_filter)
      )
      .subscribe((result) => {
        this._cache$.next({ loading: false });

        if (isFilterError(result)) {
          this._summaryCache$.next({
            loading: false,
            error: result.Filter_Api_Error,
          });
        } else if (isFilterWarning(result)) {
          this._summaryCache$.next({
            loading: false,
            warn: result.Filter_Api_Warning,
          });
        } else {
          this._summaryCache$.next({ loading: false, data: result[0] });
        }
      });
  }

  public totalInFilter(key: string): number {
    return Object.values(this.filters[key]).length;
  }

  public getFilterChanges(): Observable<Loading> {
    return this._cache$.asObservable();
  }

  public refreshFilters(): void {
    this._refresh$.next();
  }
}
