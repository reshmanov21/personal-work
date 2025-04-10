import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { SortDirection } from '@angular/material/sort';
import { Observable, zip } from 'rxjs';
import { map, shareReplay, switchMap, switchMapTo, take, tap } from 'rxjs/operators';
import {
  BinarySwitchFilter,
  DateFilter,
  FilterNameValue,
  ListFilter,
  RangeFilter,
  TranscriptFilter,
  ValueListFilter,
} from '../models/filters';
import {
  DictionaryItem,
  ClientConfig,
  FilterSystem,
  ListNameValue,
  NewSessionResponse,
} from '../models/filters-system';
import { databaseError, databaseWarning, toISODateString } from '../models/utils';
import { KnownChartData } from '../models/interaction';
import { FilterSummary } from '../models/interaction-summary';
import { ValueListItem } from '../models/value-list-item';
import { Panel } from '../models/workspace';
import { DurationToTimePipe } from '../pipes/duration-to-time.pipe';
import { AuthService } from './auth.service';
import { ErrorService } from './error.service';
import { UserSettingsService } from './user-settings.service';
import { LocaleService } from './locale.service';


export enum FilterNames {
  agent_name = 'agent_name',
  amount = 'amount',
  business_line = 'business_line',
  call_agent_first_name = 'call_agent_first_name',
  call_agent_id = 'call_agent_id',
  call_agent_last_name = 'call_agent_last_name',
  call_agent_middle_name = 'call_agent_middle_name',
  call_ani = 'call_ani',
  call_cti_id = 'call_cti_id',
  call_day_of_week = 'call_day_of_week',
  call_direction = 'call_direction',
  call_dnis = 'call_dnis',
  call_group = 'call_group',
  call_market = 'call_market',
  call_metadata_prefix = 'call_metadata_prefix',
  call_motive_a = 'call_motive_a',
  call_motive_b = 'call_motive_b',
  call_order = 'call_order',
  call_queue = 'call_queue',
  call_record_created_timestamp = 'call_record_created_timestamp',
  call_recording_date = 'call_recording_date',
  call_recording_duration_secs = 'call_recording_duration_secs',
  call_recording_hour = 'call_recording_hour',
  call_recording_id = 'call_recording_id',
  metadata_conversation_uuid = 'metadata_conversation_uuid',
  data_transfer_mode = 'data_transfer_mode',
  data_transfer_type = 'data_transfer_type',
  call_recording_time = 'call_recording_time',
  call_recording_timestamp = 'call_recording_timestamp',
  call_releasing_party = 'call_releasing_party',
  call_releasing_party_name = 'call_releasing_party_name',
  call_site = 'call_site',
  call_supervisor = 'call_supervisor',
  call_windows_auth_login = 'call_windows_auth_login',
  call_xucid = 'call_xucid',
  class_of_service = 'class_of_service',
  customer_code = 'customer_code',
  customer_number = 'customer_number',
  customer_region = 'customer_region',
  customer_session_id = 'customer_session_id',
  customer_state = 'customer_state',
  customer_state_code = 'customer_state_code',
  description = 'description',
  external_id = 'external_id',
  from_queue = 'from_queue',
  interaction_type = 'interaction_type',
  interaction_ban = 'interaction_ban',
  motive = 'motive',
  motive_sentence = 'motive_sentence',
  offers = 'offers',
  order_agent_userid = 'order_agent_userid',
  order_ban = 'order_ban',
  order_creation_date_time_cst = 'order_creation_date_time_cst',
  order_customer_id = 'order_customer_id',
  order_dis_fid = 'order_dis_fid',
  order_dis_fid_actn_cd = 'order_dis_fid_actn_cd',
  order_main_telephone_number = 'order_main_telephone_number',
  order_number = 'order_number',
  order_record_type = 'order_record_type',
  order_type = 'order_type',
  product = 'product',
  rcc = 'rcc',
  rcc_hit = 'rcc_hit',
  rcc_hit_count = 'rcc_hit_count',
  rcc_miss = 'rcc_miss',
  rcc_miss_count = 'rcc_miss_count',
  rcc_name = 'rcc_item',
  rcc_present = 'rcc_used',
  rcc_present_count = 'rcc_present_count',
  rcc_required = 'rcc_required',
  rcc_required_count = 'rcc_required_count',
  rcc_speaker_turn = 'rcc_sentence',
  sentiment = 'sentiment',
  sentiment_per_min = 'sentiment_per_min',
  slact = 'slact',
  slusoc = 'slusoc',
  speed = 'speed',
  speed_available = 'speed_available',
  to_queue = 'to_queue',
  total_recording_secs = 'total_recording_secs',
  transcript_processed = 'transcript_processed',
  transfer_count = 'transfer_count',
  transfer_sequence = 'transfer_sequence',
  usoc_dis_fid = 'usoc_dis_fid',
  usoc_dis_fid_actn_cd = 'usoc_dis_fid_actn_cd',
  date_from = 'date_from',
  date_to = 'date_to',
  date_range = 'date_range',
  agent_tsvector = 'agent_tsvector',
  caller_tsvector = 'caller_tsvector',
  text_search_join = 'text_search_join',
  profanity_type = "profanity_type",
  profanity_sentence = "profanity_sentence",
  profanity = "profanity",
  extract_entity = "extract_entity",
  extract_class = "extract_class",
  extract_sentence = "extract_sentence",
  escalation = "escalation",
  escalation_type = "escalation_type",
  escalation_sentence = "escalation_sentence",
  call_procedure = "call_procedure",
  procedure_name = "procedure_name",
  procedure_class = "procedure_class",
  procedure_sentence = "procedure_sentence",
  wrapup_data = "wrapup_data",
  auto_fle = "auto_fle",
  auto_ple = "auto_ple",
  metrics_hold_time = "metrics_hold_time",
  metrics_handling_time = "metrics_handling_time",
  metrics_queue_wait_time = "metrics_queue_wait_time",
  metrics_mute_time = "metrics_mute_time",
  metrics_talk_time = "metrics_talk_time",
  metrics_call_wrapup_time = "metrics_call_wrapup_time"
}

export const emptyDatefilters: FilterNameValue<FilterNames>[] = [
  { filter_name: FilterNames.date_from, filter_value: '1970-01-01' },
  {
    filter_name: FilterNames.date_to,
    filter_value: toISODateString(new Date()),
  },
  { filter_name: FilterNames.date_range, filter_value: null },
];

export interface SessionDataResponse {
  user_data: Partial<SessionData>;
}

export type FnCreateSession =
  | [NewSessionResponse, FilterSummary, UserFilters, { user_data: SessionData }]
  | (SessionDataResponse & NewSessionResponse);

export interface SessionData {
  interactionColumns?: FilterNames[];
  sort?: SortDirection;
  sortOn?: FilterNames;
  workspace?: Panel[];
}

interface UserFilters {
  user_filters: FilterNameValue<FilterNames>[];
}

const NEW_SESSION_RESPONSE = 0;
const INTERACTION_SUMMARY = 1;
const USER_FILTERS = 2;
const SESSION_DATA = 3;

@Injectable({
  providedIn: 'root',
})
export class InteractionFilterSystemService extends FilterSystem<
  FilterNames,
  SessionData,
  KnownChartData,
  UserFilters
> {
  private _timePipe = new DurationToTimePipe(this.settings);
  private _userFilters: FilterNameValue<FilterNames>[];

  public interactionPage: number;

  public clientConfig: ClientConfig;

  constructor(
    private readonly auth: AuthService,
    private readonly settings: UserSettingsService,
    readonly errorService: ErrorService,
    readonly http: HttpClient,
    private localeService: LocaleService
  ) {
    super(
      [new TranscriptFilter(() => this.markChanged())],
      http,
      errorService,
      {
        filtersEndpoints: { set: 'fn_set_user_filter' },
        chartEndpoints: { get: 'fn_get_chart_data' },
        chartConfigEndpoints: {
          list: 'fn_get_chart_list',
          get: 'fn_get_chart_config',
          set: 'fn_set_chart_config',
        },
        sessionDataEndpoints: { set: 'fn_put_session_data' },
        bookmarkEndpoints: {
          list: 'fn_get_bookmark_list',
          get: 'fn_get_bookmark',
          set: 'fn_set_bookmark',
          delete: 'fn_delete_bookmark',
        },
        dictionaryEndpoints: { update: 'fn_set_data_dictionary' },
        dataEndpoints: {update: 'fn_set_qa_form_json'},
      },
      'user_filters'
      );
  }

  public getCurrentDate() {
    const currentDateObj = new Date();
    currentDateObj.setHours(5);
    currentDateObj.setMinutes(30);
    currentDateObj.setSeconds(0);
    currentDateObj.setMilliseconds(0);
    return currentDateObj.toISOString();
  }

  public getAgentFilterStartDate() {
    const currentDate = new Date();
    const oldDate = new Date(currentDate);
    oldDate.setDate(oldDate.getDate() - 180);
    oldDate.setHours(5);
    oldDate.setMinutes(30);
    oldDate.setSeconds(0);
    oldDate.setMilliseconds(0);
    return oldDate.toISOString();
  }

  public initialiseSystem(): Observable<FilterSystem<FilterNames>> {
    if (!this._systemInitialised$) {
      this._filtersUpdated$.next({ loading: true });

      const overrides = {};
      const AGENT_SET_FILTERS: FilterNameValue[] = [
        {filter_name:"date_from",filter_value:this.getAgentFilterStartDate()},
        {filter_name:"date_to",filter_value:this.getCurrentDate()},
        {filter_name:"date_range",filter_value:null}]
      overrides[this.filterOverridePropertyKey] = AGENT_SET_FILTERS;

      this._systemInitialised$ = this.auth.rolesSet.pipe(
        take(1),
        switchMapTo(
          this.http.get<FnCreateSession>('fn_create_session').pipe(
            tap((session) => {
              let error = databaseError(session);

              if (error) {
                this.errorService.setError('There was an error creating a session', {
                  details: error,
                });
                return;
              }

              const summary = session[INTERACTION_SUMMARY];

              error = databaseError(summary);

              if (error) {
                this.errorService.setError('There was an error creating a session', {
                  details: error,
                });
                return;
              }

              const warn = databaseWarning(summary);

              if (warn) {
                this.errorService.setError('There was an error creating a session', {
                  details: warn,
                });
                return;
              }

              
              this._sessionData = session[SESSION_DATA].user_data;
              this._sessionId = (session[NEW_SESSION_RESPONSE] as NewSessionResponse).new_session;

              if(this.auth.isAgent) {
                this.setUserFilters(overrides).subscribe(
                  (result) => {
                    this.getAgentFilters(this._sessionId).subscribe(
                      (result) => {
                        session[USER_FILTERS].user_filters = result;
                        setTimeout(() => {
                          this.reloadFilters();
                        }, 1000)
                      }
                    )
                  }
                );
              }

              this._summary = summary;
              this._userFilters = session[USER_FILTERS].user_filters;
            }),
            switchMap(() =>
              zip(
                this.http
                  .get<ListNameValue<FilterNames>[]>('fn_get_filter_lists', {
                    params: { sessionId: this._sessionId,
                      fields : ["agent_approval_status",
                      "data_resource_type",
                      "data_task_assignment_status",
                      "data_task_attributes_direction",
                      "data_task_queue_name",
                      "data_team_name",
                      "data_transfer_mode",
                      "data_transfer_status",
                      "data_worker_attributes_account_id",
                      "data_transfer_type",
                      "data_worker_attributes_client_id",
                      "data_worker_attributes_roles",
                      "data_worker_previous_activity_name",
                      "data_workflow_name",
                      "metadata_channel_unique_name",
                      "metadata_client_id",
                      "metadata_event_provider",
                      "date_range",
                      "event_day_of_week",
                      "data_resource_type",
                      "data_task_queue_name",
                      "data_worker_activity_name",
                      "data_worker_name",
                      "data_worker_attributes_fullname",
                      "data_worker_attributes_delivery_center",
                      "call_recording_id",
                      "metadata_conversation_uuid",
                      "metadata_interaction_state",
                      "call_direction",
                      "qa_email",
                      "sub_intent",
                      "intent",
                      "sentiment"]},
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
                this.http
                  .get<DictionaryItem<FilterNames>[]>('fn_get_data_dictionary', {
                    params: { sessionId: this._sessionId },
                  })
                  .pipe(
                    tap((result) => {
                      result.forEach((item) => {
                        // hidden is stored as a string, parse this out to a boolean for work in client
                        item.hidden = ((item.hidden as unknown) as string) === 'true';
                        this.aliasOf[item.data_field] = item.data_field_alias;
                        this.singularAliasOf[item.data_field] = item.data_alias_singular;
                      });

                      this._dictionary = result;
                    })
                  ),
                  this.http
                  .post<ClientConfig>('fn_get_client_config', {
                    config_values: [ "CI_ENABLE_QA_FORM", "CI_ENABLE_VIDEO_SCREENING", "CI_QA_FORM", "CI_ENABLE_SUMMARY_SCORING", "CI_QA_SUPERVISORS"],
                  })
                  .pipe(
                    tap((result) => {
                    this.clientConfig = result;
                    })
                  ),
                this.settings.loadUserSettings(undefined, this)
              )
            ),
            tap(
              ([filters, dictionary, clientConfig, _settings]: [
                ListNameValue<FilterNames>[],
                DictionaryItem<FilterNames>[],
                ClientConfig,
                unknown
              ]) => {
                dictionary.forEach((item) => {
                  for (let item_name of [
                    item.list_filter_name,
                    item.min_range_filter,
                    item.max_range_filter,
                    item.binary_filter_name,
                    item.free_text_filter
                  ]) {
                    if (item_name && !this._userFilters.find(filter => filter.filter_name === item_name)){
                      console.warn('Filter type not found (dictionary did not match to any known filter)',item_name);
                    }
                  }

                  if (item.data_field === FilterNames.call_recording_date) {

                    const currentDateRange = filters
                    .find((x) => x.list_name === FilterNames.date_range)?.list_values || [];
                    if (!currentDateRange) {
                      console.warn('Filter list not found',FilterNames.date_range);
                    }

                    this.filters.push(new DateFilter(() => this.markChanged(), item, currentDateRange));
                    return;
                  }

                  if (item.list_has_values=="Y" && item.list_filter_name) {
                    const searchFilterItems = filters
                      .find((x) => x.list_name === item.list_filter_name)
                      ?.list_values.map((filterItem) => new ValueListItem(filterItem)) || [];

                      if (!searchFilterItems) {
                        console.warn('Filter list not found',item.list_filter_name);
                        this.filters.push(new ListFilter(() => this.markChanged(), item, []));
                      }
                      else {
                        this.filters.push(new ValueListFilter(() => this.markChanged(), item, searchFilterItems));
                      }

                  } 
                  else if (item.min_range_filter && item.max_range_filter) {
                    
                    if (item.data_field === FilterNames.call_recording_duration_secs) {

                      this.filters.push(
                        new RangeFilter(
                          () => this.markChanged(),
                          item,
                          undefined,
                          undefined,
                          'seconds',
                          's',
                          (duration) => this._timePipe.transform(duration)
                        )
                      );
                      return;
                    }

                    this.filters.push(new RangeFilter(() => this.markChanged(), item));
                  } else if (item.list_filter_name) {
                    this.filters.push(new ListFilter(() => this.markChanged(), item, []));
                  } else if (item.binary_filter_name) {
                    this.filters.push(new BinarySwitchFilter(() => this.markChanged(), item));
                  }
                });

                this.setFilters(this._userFilters);
                this._filtersUpdated$.next({ loading: false });
              }
            ),
            map(() => this),
            shareReplay(1)
          )
        )
      );
    }

    return this._systemInitialised$;
  }

  public getUserFilters(): Observable<FilterNameValue<FilterNames>[]> {
    return this.http.get<[FilterSummary, UserFilters]>('fn_get_user_filters').pipe(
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

        this._summary = response[0];
        this.setFilters(response[1].user_filters);

        return response[1].user_filters;
      })
    );
  }

  public getAgentFilters(sessionId: string): Observable<FilterNameValue<FilterNames>[]> {
    return this.http.get<[FilterSummary, UserFilters]>('fn_get_user_filters', {
      params: { sessionId: sessionId},
    }).pipe(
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

        this._summary = response[0];
        this.setFilters(response[1].user_filters);

        return response[1].user_filters;
      })
    );
  }

  public updateFilters(): void {
    if (this._markedForChange) {
      this.interactionPage = undefined;
    }

    super.updateFilters();
  }

  public resetFilters(): void {
    this.interactionPage = undefined;
    super.resetFilters();
  }

  public reloadFilters(): void {
    this.interactionPage = undefined;
    super.reloadFilters();
  }

  public updateQaFormJson(interaction_id: string, jsonObject : any, htmlMessage: any): Observable<unknown> {
    return super.updateQaFormJson(interaction_id, jsonObject, htmlMessage);
  }

  public sendEmail(recipient_list: string, cc_list: string, subject : string, htmlMessage: String) {
    return super.sendEmail(recipient_list, cc_list, subject, htmlMessage);
  }

  public updateAgentApproval(interaction_id: string, jsonObject : any): Observable<unknown> {
    return super.updateAgentApproval(interaction_id, jsonObject);
  }

  public getOnDemandTranscript(call_recording_timestamp: string, call_recording_id: string): boolean {
    return super.getOnDemandTranscript(call_recording_timestamp, call_recording_id);
  }
}

