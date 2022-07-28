import { HttpClient } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FILTER_SYSTEM } from '../filter-system-provider';
import { FilterSystem } from '../models/filters-system';
import { databaseError } from '../models/utils';
import { ErrorService } from './error.service';

export interface DefaultUserSettings {
  show_seconds: number;
  navbar_collapsed: boolean;
  interaction_view_panes: { [pane: string]: boolean };
  timezone: string;
  locale: string;
}

export interface TimeZone {
  tz_name: string;
  utc_offset: string;
  sort_order: number;
}

export interface SettingsLists {
  [list: string]: unknown;
  timezone: TimeZone[];
}

@Injectable({
  providedIn: 'root',
})
export class UserSettingsService {
  private changed$ = new Subject<void>();

  public settingLists: SettingsLists;

  public settings: { [context: string]: unknown; default: Partial<DefaultUserSettings> } = {
    default: {},
  };

  public settingsChanged$ = this.changed$.asObservable();

  constructor(
    private readonly injector: Injector,
    private readonly http: HttpClient,
    private readonly errorService: ErrorService
  ) {}

  public loadSettingsLists(filterSystem?: FilterSystem): Observable<SettingsLists> {
    filterSystem = filterSystem ?? this.injector.get<FilterSystem>(FILTER_SYSTEM);

    return this.http
      .get<SettingsLists>('fn_get_setting_lists')
      .pipe(tap((result) => (this.settingLists = result)));
  }

  public loadUserSettings<T = DefaultUserSettings>(
    context: string = 'default',
    filterSystem?: FilterSystem
  ): Observable<T> {
    filterSystem = filterSystem ?? this.injector.get<FilterSystem>(FILTER_SYSTEM);

    return this.http
      .get<T>('fn_get_user_settings', {
        params: { sessionId: filterSystem.sessionId, context },
      })
      .pipe(tap((settings) => (this.settings[context] = settings ?? {})));
  }

  public saveUserSettings<T>(
    settings?: T,
    context: string = 'default',
    filterSystem?: FilterSystem
  ): Observable<T> {
    filterSystem = filterSystem ?? this.injector.get<FilterSystem>(FILTER_SYSTEM);

    settings = Object.assign(this.settings[context], settings);

    return this.http
      .put<T>('fn_put_user_settings', settings, {
        params: { sessionId: filterSystem.sessionId, context },
      })
      .pipe(
        tap((result) => {
          const error = databaseError(result);

          if (error) {
            this.errorService.setError('Failed to save user settings', { details: error });
          } else {
            // console.log(settings);

            this.settings[context] = settings;
            this.changed$.next();
          }
        })
      );
  }

  public resetUserSettings(
    context: string = 'default',
    filterSystem?: FilterSystem
  ): Observable<unknown> {
    filterSystem = filterSystem ?? this.injector.get<FilterSystem>(FILTER_SYSTEM);

    return this.http
      .put(
        'fn_put_user_settings',
        {},
        {
          params: { sessionId: filterSystem.sessionId, context },
        }
      )
      .pipe(
        tap((result) => {
          const error = databaseError(result);

          if (error) {
            this.errorService.setError('Failed to save user settings', { details: error });
          } else {
            this.settings[context] = {};
            this.changed$.next();
          }
        })
      );
  }
}
