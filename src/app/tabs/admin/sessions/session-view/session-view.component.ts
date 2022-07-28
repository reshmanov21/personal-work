import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
} from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { faCode, faTimes } from '@fortawesome/free-solid-svg-icons';
import { Observable, ReplaySubject, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { loadingMap } from 'src/app/map-with-loading';
import { ApiResult } from 'src/app/models/api-results';
import { FilterNameValue } from 'src/app/models/filters';
import { ChartConfig } from 'src/app/models/filters-system';
import { Group, groupByArray } from 'src/app/models/group-by-array';
import { Loadable } from 'src/app/models/loading';
import {
  AdminFilterSystemService,
  FilterNames,
} from 'src/app/services/admin-filter-system.service';
import { JsonViewerComponent } from '../json-viewer/json-viewer.component';

export interface RequestJson {
  chart_config: ChartConfig[];
  user_filters: FilterNameValue[];
  p_in_bookmark_name: string;
  p_in_copy_dates: string;
}

export interface CallsData {
  log_date: string;
  log_key: number;
  log_timestamp: Date;
  log_step: string;
  log_response: 'Error' | 'Notice' | 'Success';
  log_rows: number;
  log_error: string;
  api_function_call: string;
  user_id: string;
  user_session: string;
  request_json: RequestJson;
  response_cache_key: string;
  elapsed_time: string;
  chart_name: string;
  user_filters?: any;
  chart_config?: any;
  user_session_data?: any;
}

interface CallItemMetadata {
  tag: string;
  key: string;
  data: unknown;
  isObject: boolean;
  isEmpty: boolean;
}

@Component({
  selector: 'app-session-view',
  templateUrl: './session-view.component.html',
  styleUrls: ['./session-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionViewComponent implements OnChanges {
  faTimes = faTimes;
  faCode = faCode;

  private sessionId$ = new ReplaySubject<string>(1);

  public sessionCalls$: Observable<
    Loadable<
      {
        grouped: Group<CallItemMetadata>[];
        call: CallsData;
      }[]
    >
  >;

  @Input()
  public sessionId: string;

  @Output()
  public closeStream = new EventEmitter();

  constructor(private filterSystem: AdminFilterSystemService, private bottomSheet: MatBottomSheet) {
    this.sessionCalls$ = this.filterSystem
      .getChart<CallsData>(
        'Calls',
        undefined,
        this.sessionId$.pipe(
          map((sessionId) => ({
            admin_filters: [{ filter_name: FilterNames.query_session_id, filter_value: sessionId }],
          }))
        )
      )
      .pipe(
        loadingMap((data) => {
          return data.map((entry) => {
            const x = groupByArray(
              Object.keys(entry)
                .map((key) => this.parseEntryItem(key, entry))
                .sort((a, b) => a.key.localeCompare(b.key)),
              'tag'
            );

            return { grouped: x, call: entry };
          });
        })
      );
  }

  ngOnChanges(): void {
    if (this.sessionId) {
      this.sessionId$.next(this.sessionId);
    }
  }

  public viewItem(json: unknown): void {
    this.bottomSheet.open(JsonViewerComponent, { data: json });
  }

  private parseEntryItem(key: string, entry: unknown): CallItemMetadata {
    const tag = key.split('_')[0];

    let data = entry[key];
    let isObject = typeof data === 'object';

    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
        isObject = true;
      } catch {}
    }

    return {
      tag,
      key,
      data,
      isObject,
      isEmpty:
        data === null ||
        JSON.stringify(data) === '{}' ||
        (Array.isArray(data) && data.length === 0),
    };
  }
}
