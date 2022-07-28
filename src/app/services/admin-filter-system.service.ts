import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, zip } from 'rxjs';
import { map, shareReplay, switchMap, switchMapTo, take, tap } from 'rxjs/operators';
import { DateFilter, FilterNameValue, ListFilter, ValueListFilter } from '../models/filters';
import {
  DictionaryItem,
  FilterSystem,
  ListNameValue,
  NewSessionResponse,
} from '../models/filters-system';
import { databaseError, databaseWarning } from '../models/utils';
import { ValueListItem } from '../models/value-list-item';
import { AuthService } from './auth.service';
import { ErrorService } from './error.service';
import { UserSettingsService } from './user-settings.service';

export enum FilterNames {
  api_function_call = 'api_function_call',
  chart_name = 'chart_name',
  log_response = 'log_response',
  log_step = 'log_step',
  query_user_id = 'query_user_id',
  query_session_id = 'query_session_id',
  date_from = 'date_from',
  date_to = 'date_to',
  date_range = 'date_range',
}

interface AdminFilters {
  admin_filters: FilterNameValue<FilterNames>[];
}

@Injectable({
  providedIn: 'root',
})
export class AdminFilterSystemService extends FilterSystem<
  FilterNames,
  unknown,
  unknown,
  AdminFilters
> {
  private _adminFilters: FilterNameValue<FilterNames>[];

  constructor(
    private readonly auth: AuthService,
    private readonly settings: UserSettingsService,
    http: HttpClient,
    errorService: ErrorService
  ) {
    super(
      [
        new ListFilter<FilterNames>(() => this.markChanged(), {
          data_field: FilterNames.query_session_id,
          data_field_alias: FilterNames.query_session_id,
          data_alias_singular: FilterNames.query_session_id,
          list_filter_name: FilterNames.query_session_id,
          control_group: 'Filters',
        } as DictionaryItem<FilterNames>),
      ],
      http,
      errorService,
      {
        filtersEndpoints: { set: 'fn_set_admin_filter' },
        chartEndpoints: { get: 'fn_get_admin_data' },
      },
      'admin_filters'
    );
  }

  public initialiseSystem(): Observable<FilterSystem<FilterNames, unknown, unknown, AdminFilters>> {
    if (!this._systemInitialised$) {
      this._filtersUpdated$.next({ loading: true });

      this._systemInitialised$ = this.auth.rolesSet.pipe(
        take(1),
        switchMapTo(
          this.http.get<NewSessionResponse>('fn_create_admin_session').pipe(
            tap((session) => {
              const error = databaseError(session);

              if (error) {
                this.errorService.setError('There was an error creating a session', {
                  details: error,
                });
                return;
              }

              this._sessionId = session.new_session;
              this._adminFilters = session[this.filterOverridePropertyKey];
            }),
            switchMap(() =>
              zip(
                this.http
                  .get<ListNameValue[]>('fn_get_admin_filter_lists', {
                    params: { sessionId: this._sessionId },
                  })
                  .pipe(
                    tap((filters) => {
                      const error = databaseError(filters);

                      if (error) {
                        this.errorService.setError(
                          'There was an error while grabbing the filter lists',
                          { details: error }
                        );
                      }
                    })
                  ),
                this.settings.loadUserSettings(undefined, this)
              )
            ),
            tap(([filters, _]) => {
              const dateDictionaryItem = {
                data_field_alias: 'date',
                data_alias_singular: 'date',
                list_filter_name: FilterNames.date_range,
                min_range_filter: FilterNames.date_from,
                max_range_filter: FilterNames.date_to,
              } as DictionaryItem<FilterNames>;

              this._dictionary = [dateDictionaryItem];
              this.filters.push(
                new DateFilter<FilterNames>(() => this.markChanged(), dateDictionaryItem, false)
              );

              this.filters.push(
                ...filters.map((filter) => {
                  const filterDictionaryItem = {
                    data_field: filter.list_name,
                    data_field_alias: filter.list_name,
                    data_alias_singular: filter.list_name,
                    list_filter_name: filter.list_name,
                    list_has_values: 'Y',
                    control_group: 'Filters',
                  } as DictionaryItem<FilterNames>;

                  this.dictionary.push(filterDictionaryItem);

                  return new ValueListFilter<FilterNames>(
                    () => this.markChanged(),
                    filterDictionaryItem,
                    filter.list_values.map((value) => new ValueListItem(value))
                  );
                })
              );

              this.dictionary.forEach((item) => {
                this.aliasOf[item.data_field] = item.data_field_alias;
                this.singularAliasOf[item.data_field] = item.data_alias_singular;
              });

              this.setFilters(this._adminFilters);
              this._filtersUpdated$.next({ loading: false });
            }),
            map(() => this),
            shareReplay(1)
          )
        )
      );
    }

    return this._systemInitialised$;
  }

  public getUserFilters(): Observable<FilterNameValue[]> {
    return this.http.get<AdminFilters>('fn_get_admin_filter').pipe(
      map((response) => {
        const error = databaseError(response);
        if (error) {
          this.errorService.setError('Something went wrong while getting user filters', {
            details: error,
          });
          return;
        }

        const warn = databaseWarning(response);
        if (warn) {
          console.warn('Warning while getting user filters', response);
          return;
        }

        this.setFilters(response.admin_filters);

        return response.admin_filters;
      })
    );
  }
}
