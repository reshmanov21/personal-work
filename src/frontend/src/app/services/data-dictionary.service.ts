import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface DictionaryItem {
  data_field: string;
  data_format: string;
  data_source: string;
  data_field_description: string;
  data_field_alias: string;
}

@Injectable({
  providedIn: 'root',
})
export class DataDictionaryService {
  public readonly dictionary: DictionaryItem[] = [];

  constructor(http: HttpClient) {
    http
      .get<DictionaryItem[]>('fn_get_data_dictionary')
      .subscribe((result) => this.dictionary.push(...result));
  }
}
