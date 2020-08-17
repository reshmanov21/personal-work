import { Injectable } from '@angular/core';
import { ReplaySubject, zip, Subject, of } from 'rxjs';
import { SearchFilter, TranscriptSearchFilter } from '../models/search-filter';
import { HttpClient } from '@angular/common/http';
import { Filters } from '../models/filters';
import { debounceTime, tap, switchMap } from 'rxjs/operators';
import { FilterCategory } from '../models/filter-category';
import { InteractionSummary } from '../models/interaction-summary';
import { Loading, Loadable } from '../models/loading';
import { SessionService } from './session.service';

import { UserData } from '../models/user-data';
import { UserDataService } from './user-data.service';

import { startOfYear, endOfYear, formatISO, parseISO } from 'date-fns';
import { FilterRange } from '../models/filter-range';

export enum FilterNames {
  date_from = 'date_from',
  date_to = 'date_to',
  date_range = 'date_range',
  call_recording_id = 'call_recording_id',
  call_ani = 'call_ani',
  call_dnis = 'call_dnis',
  call_cti_id = 'call_cti_id',
  call_day_of_week = 'call_day_of_week',
  agent_name = 'agent_name',
  call_supervisor = 'call_supervisor',
  call_direction = 'call_direction',
  call_queue = 'call_queue',
  call_site = 'call_site',
  call_group = 'call_group',
  call_market = 'call_market',
  call_xucid = 'call_xucid',
  customer_number = 'customer_number',
  customer_state = 'customer_state',
  customer_region = 'customer_region',
  business_line = 'business_line',
  call_motive_a = 'call_motive_a',
  call_motive_b = 'call_motive_b',
  agent_tsvector = 'agent_tsvector',
  caller_tsvector = 'caller_tsvector',
  rcc_name = 'rcc_name',
  rcc_required = 'rcc_required',
  rcc_present = 'rcc_present',
  rcc_hit = 'rcc_hit',
  rcc_miss = 'rcc_miss',
  duration_from = 'duration_from',
  duration_to = 'duration_to',
  sentiment_from = 'sentiment_from',
  sentiment_to = 'sentiment_to',
  transfer_count_from = 'transfer_count_from',
  transfer_count_to = 'transfer_count_to',
  from_queue = 'from_queue',
  to_queue = 'to_queue',
  interaction_type = 'interaction_type',
}

export const dataDictionary: {
  [key: string]: string;
} = {
  agent_name: 'Agents',
  business_line: 'Business Line',
  call_day_of_week: 'Days of the Week',
  call_direction: 'Call Direction',
  call_group: 'Groups',
  call_market: 'Markets',
  call_motive_a: 'Motive A',
  call_motive_b: 'Motive B',
  call_queue: 'Queues',
  call_site: 'Sites',
  call_supervisor: 'Supervisors',
  customer_region: 'Regions',
  customer_state: 'States',
  rcc_name: 'RCCs',
  from_queue: 'From Queue',
  to_queue: 'To Queue',
  interaction_type: 'Types',
  duration: 'Duration',
  motives: 'Motives',
  sentiment: 'Sentiment',
  transferCount: 'Transfers',
  directions: 'Direction',
  customer_number: 'Customer Numbers',
  call_ani: 'Call ANI',
  call_dnis: 'Call DNIS',
  call_cti_id: 'Call CTI ID',
  call_xucid: 'Call XUCID',
  call_recording_id: 'Call Recording ID',
};

export const emptyDatefilters: FilterNameValue[] = [
  { filter_name: FilterNames.date_from, filter_value: '1970-01-01' },
  {
    filter_name: FilterNames.date_to,
    filter_value: formatISO(endOfYear(new Date()), { representation: 'date' }),
  },
  { filter_name: FilterNames.date_range, filter_value: null },
];

export function getEmptyUserFilters(): FilterNameValue[] {
  return [
    { filter_name: FilterNames.call_recording_id, filter_value: null },
    { filter_name: FilterNames.call_ani, filter_value: null },
    { filter_name: FilterNames.call_dnis, filter_value: null },
    { filter_name: FilterNames.call_cti_id, filter_value: null },
    { filter_name: FilterNames.call_day_of_week, filter_value: null },
    { filter_name: FilterNames.agent_name, filter_value: null },
    { filter_name: FilterNames.call_supervisor, filter_value: null },
    { filter_name: FilterNames.call_direction, filter_value: null },
    { filter_name: FilterNames.call_queue, filter_value: null },
    { filter_name: FilterNames.call_site, filter_value: null },
    { filter_name: FilterNames.call_group, filter_value: null },
    { filter_name: FilterNames.call_market, filter_value: null },
    { filter_name: FilterNames.call_xucid, filter_value: null },
    { filter_name: FilterNames.customer_number, filter_value: null },
    { filter_name: FilterNames.customer_state, filter_value: null },
    { filter_name: FilterNames.customer_region, filter_value: null },
    { filter_name: FilterNames.business_line, filter_value: null },
    { filter_name: FilterNames.call_motive_a, filter_value: null },
    { filter_name: FilterNames.call_motive_b, filter_value: null },
    { filter_name: FilterNames.agent_tsvector, filter_value: null },
    { filter_name: FilterNames.caller_tsvector, filter_value: null },
    { filter_name: FilterNames.rcc_name, filter_value: null },
    { filter_name: FilterNames.rcc_required, filter_value: null },
    { filter_name: FilterNames.rcc_present, filter_value: null },
    { filter_name: FilterNames.rcc_hit, filter_value: null },
    { filter_name: FilterNames.rcc_miss, filter_value: null },
    { filter_name: FilterNames.duration_from, filter_value: null },
    { filter_name: FilterNames.duration_to, filter_value: null },
    { filter_name: FilterNames.sentiment_from, filter_value: null },
    { filter_name: FilterNames.sentiment_to, filter_value: null },
    { filter_name: FilterNames.transfer_count_from, filter_value: null },
    { filter_name: FilterNames.transfer_count_to, filter_value: null },
    { filter_name: FilterNames.from_queue, filter_value: null },
    { filter_name: FilterNames.to_queue, filter_value: null },
    { filter_name: FilterNames.interaction_type, filter_value: null },
  ];
}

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
  private _updateFilters$ = new Subject<boolean>();
  private _filterChangesLoading$ = new ReplaySubject<Loading>(1);
  private _summaryCache$ = new ReplaySubject<Loadable<InteractionSummary>>(1);
  private _filtersLoading$ = new ReplaySubject<boolean>(1);

  public firstDate: string;
  public lastDate: string;

  public from: Date = startOfYear(new Date());
  public to: Date = endOfYear(new Date());
  public dateRange: string;

  public transcriptQueries: TranscriptSearchFilter[] = [];
  public duration = new FilterRange();
  public sentiment = new FilterRange();
  public transferCount = new FilterRange();

  public rccRequired = false;
  public rccPresent = false;
  public rccHit: boolean | undefined;

  public customerNumbers: string[] = [];
  public callAnis: string[] = [];
  public callDnis: string[] = [];
  public callCtiIds: string[] = [];
  public callXucIds: string[] = [];
  public callRecordingIds: string[] = [];

  public readonly filtersLoading$ = this._filtersLoading$.asObservable();
  public readonly summary$ = this._summaryCache$.asObservable();
  public readonly filterChanges$ = this._filterChangesLoading$.asObservable();

  public filters: Filters = {};

  public queues: SearchFilter[];
  public businessLines: SearchFilter[];
  public daysOfTheWeek: SearchFilter[];
  public groups: SearchFilter[];
  public supervisors: SearchFilter[];
  public agents: SearchFilter[];
  public markets: SearchFilter[];
  public regions: SearchFilter[];
  public sites: SearchFilter[];
  public states: SearchFilter[];
  public rccs: SearchFilter[];
  public motivesA: SearchFilter[];
  public motivesB: SearchFilter[];
  public directions: SearchFilter[];
  public fromQueues: SearchFilter[];
  public toQueues: SearchFilter[];
  public types: SearchFilter[];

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
          if (list.list_name === FilterNames.date_range) {
            return;
          }

          const category: FilterCategory = {};

          list.list_values?.forEach((filter) => {
            category[filter] = new SearchFilter(filter, filter);
          });

          this.filters[list.list_name] = category;
        });

        this.queues = Object.values(this.filters.call_queue);
        this.businessLines = Object.values(this.filters.business_line);
        this.daysOfTheWeek = Object.values(this.filters.call_day_of_week);
        this.groups = Object.values(this.filters.call_group);
        this.supervisors = Object.values(this.filters.call_supervisor);
        this.agents = Object.values(this.filters.agent_name);
        this.markets = Object.values(this.filters.call_market);
        this.regions = Object.values(this.filters.customer_region);
        this.sites = Object.values(this.filters.call_site);
        this.states = Object.values(this.filters.customer_state);
        this.rccs = Object.values(this.filters.rcc_name);
        this.motivesA = Object.values(this.filters.call_motive_a);
        this.motivesB = Object.values(this.filters.call_motive_b);
        this.directions = Object.values(this.filters.call_direction);
        this.fromQueues = Object.values(this.filters.from_queue);
        this.toQueues = Object.values(this.filters.to_queue);
        this.types = Object.values(this.filters.interaction_type);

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
        this._filtersLoading$.next(false);
        this._filterChangesLoading$.next({ loading: false, error });
        this._summaryCache$.next({ loading: false, error });
      }
    );

    this._updateFilters$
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
                ...this.customerNumbers.map(
                  (x) =>
                    ({
                      filter_name: FilterNames.customer_number,
                      filter_value: x,
                    } as FilterNameValue)
                ),
                ...this.callAnis.map(
                  (x) => ({ filter_name: FilterNames.call_ani, filter_value: x } as FilterNameValue)
                ),
                ...this.callDnis.map(
                  (x) =>
                    ({ filter_name: FilterNames.call_dnis, filter_value: x } as FilterNameValue)
                ),
                ...this.callCtiIds.map(
                  (x) =>
                    ({ filter_name: FilterNames.call_cti_id, filter_value: x } as FilterNameValue)
                ),
                ...this.callXucIds.map(
                  (x) =>
                    ({ filter_name: FilterNames.call_xucid, filter_value: x } as FilterNameValue)
                ),
                ...this.callRecordingIds.map(
                  (x) =>
                    ({
                      filter_name: FilterNames.call_recording_id,
                      filter_value: x,
                    } as FilterNameValue)
                ),
              ],
            };

            // Grab all the agent and either transcripts and add them as agent_tsvectors
            postBody.user_filters.push(
              ...this.transcriptQueries
                .filter((x) => x.searchPersonType === 'agent' || x.searchPersonType === 'either')
                .map((query) => ({
                  filter_name: FilterNames.agent_tsvector,
                  filter_value: query.key,
                }))
            );

            // Grab all the customer and either transcripts and add them as caller_tsvectors
            postBody.user_filters.push(
              ...this.transcriptQueries
                .filter((x) => x.searchPersonType === 'customer' || x.searchPersonType === 'either')
                .map((query) => ({
                  filter_name: FilterNames.caller_tsvector,
                  filter_value: query.key,
                }))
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

  private resetFields(): void {
    this.duration.reset();
    this.sentiment.reset();
    this.transferCount.reset();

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
        this.from = parseISO(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.date_to) {
        this.to = parseISO(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.date_range) {
        this.dateRange = userFilter.filter_value as string;
        return;
      }

      // Ensure that any words already appearing in a vector set is set to `either` instead of adding it twice.
      if (
        (userFilter.filter_name === FilterNames.agent_tsvector ||
          userFilter.filter_name === FilterNames.caller_tsvector) &&
        this.transcriptQueries.some((q) => q.key === userFilter.filter_value)
      ) {
        this.transcriptQueries.find((q) => q.key === userFilter.filter_value).searchPersonType =
          'either';
        return;
      } else if (userFilter.filter_name === FilterNames.agent_tsvector) {
        this.transcriptQueries.push(
          new TranscriptSearchFilter(userFilter.filter_value as string, 'agent', 'any')
        );
        return;
      } else if (userFilter.filter_name === FilterNames.caller_tsvector) {
        this.transcriptQueries.push(
          new TranscriptSearchFilter(userFilter.filter_value as string, 'customer', 'any')
        );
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

      if (userFilter.filter_name === FilterNames.customer_number) {
        this.customerNumbers.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.call_ani) {
        this.callAnis.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.call_dnis) {
        this.callDnis.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.call_cti_id) {
        this.callCtiIds.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.call_xucid) {
        this.callXucIds.push(userFilter.filter_value as string);
        return;
      }

      if (userFilter.filter_name === FilterNames.call_recording_id) {
        this.callRecordingIds.push(userFilter.filter_value as string);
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
