import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, ReplaySubject } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { Loading } from '../models/loading';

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
  rcc_name = 'rcc_name',
  rcc_present = 'rcc_present',
  rcc_present_count = 'rcc_present_count',
  rcc_required = 'rcc_required',
  rcc_required_count = 'rcc_required_count',
  rcc_speaker_turn = 'rcc_speaker_turn',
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
  transcript_queries_not_real_item = 'transcript_queries',
}

export type DictionaryFormat =
  | 'timestamp without time zone'
  | 'text'
  | 'jsonb_mapped_field'
  | 'jsonb'
  | 'numeric'
  | 'integer'
  | 'date'
  | 'double precision'
  | 'time without time zone';

export interface DictionaryItem {
  data_field: FilterNames;
  data_format: DictionaryFormat;
  data_source: string;
  data_field_description: string;
  data_field_alias: string;
  data_alias_singular: string;
  list_filter_name: FilterNames;
  list_has_values: 'Y' | null;
  max_range_filter: string;
  min_range_filter: string;
  binary_filter_name: FilterNames;
  control_group: string;
  sort_order: number;
}

export type DictionaryLookup = { [key in FilterNames]?: string };

export type FnSetDataDictionary = DictionaryResponse | DictionaryError;

export interface DictionaryResponse {
  fn_set_data_dictionary: 'Success';
}

export interface DictionaryError {
  Dictionary_Api_Error: string;
}

export function isDictionaryError(object: any): object is DictionaryError {
  return 'Dictionary_Api_Error' in object;
}

@Injectable({
  providedIn: 'root',
})
export class DataDictionaryService {
  private _loaded$ = new ReplaySubject<void>(1);

  public readonly aliasOf: DictionaryLookup = {};
  public readonly singularAliasOf: DictionaryLookup = {};
  public readonly dictionary: DictionaryItem[] = [];

  public readonly loaded$ = this._loaded$.asObservable();

  constructor(private http: HttpClient) {
    http.get<DictionaryItem[]>('fn_get_data_dictionary').subscribe((result) => {
      for (const item of result) {
        this.aliasOf[item.data_field] = item.data_field_alias;
        this.singularAliasOf[item.data_field] = item.data_alias_singular;
      }

      this.dictionary.push(...result);
      this._loaded$.next();
    });
  }

  public updateDictionary(items: DictionaryItem[]): Observable<Loading> {
    return this.http.post<FnSetDataDictionary>('fn_set_data_dictionary', items).pipe(
      map((response) => {
        if (isDictionaryError(response)) {
          return { loading: false, error: response.Dictionary_Api_Error };
        } else {
          for (const item of items) {
            this.updateDictionaryItemValues(item);
          }

          return { loading: false };
        }
      }),
      startWith({ loading: true })
    );
  }

  private updateDictionaryItemValues(item: DictionaryItem): void {
    const dictionaryItem = this.dictionary.find((x) => x.data_field === item.data_field);

    if (dictionaryItem) {
      Object.assign(dictionaryItem, item);
      this.aliasOf[item.data_field] = item.data_field_alias;
      this.singularAliasOf[item.data_field] = item.data_alias_singular;
    } else {
      console.warn('Failed to find dictionary item', item.data_field, 'passed in item was', item);
    }
  }
}
