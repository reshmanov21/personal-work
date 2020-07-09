import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';

import {
  faCircle,
  faHeadset,
  faComment,
  faPlay,
  faChevronUp,
  faChevronDown,
  faChevronLeft,
  faChevronRight,
  faTh,
  faSignOutAlt,
  faSignInAlt,
  faGripLinesVertical,
} from '@fortawesome/free-solid-svg-icons';

import {
  ChartService,
  PageNumbers,
  emptyDatefilters,
  Overrides,
} from 'src/app/services/chart.service';

import { loadingMap, pagniationTap, loadingTap } from 'src/app/map-with-loading';
import { Subject, ReplaySubject, of } from 'rxjs';
import { takeUntil, map, startWith, filter, takeWhile } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { PaginationResult } from 'src/app/models/api-results';
import { UserDataService } from 'src/app/services/user-data.service';
import { moveItemInArray, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FiltersService } from 'src/app/services/filters.service';
import {
  InteractionFormatted,
  InteractionUnformatted,
  formatInteraction,
} from 'src/app/models/interaction';

import { DateFnsConfigurationService } from 'ngx-date-fns';
import { format } from 'date-fns';

export interface ColumnState {
  loading: boolean;
}

@Component({
  selector: 'app-interactions',
  templateUrl: './interactions.component.html',
  styleUrls: ['./interactions.component.scss'],
})
export class InteractionsComponent implements OnInit, OnDestroy {
  faCircle = faCircle;
  faHeadset = faHeadset;
  faComment = faComment;
  faPlay = faPlay;
  faChevronUp = faChevronUp;
  faChevronDown = faChevronDown;
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faTh = faTh;
  faSignOutAlt = faSignOutAlt;
  faSignInAlt = faSignInAlt;
  faGripLinesVertical = faGripLinesVertical;

  public readonly columnMappings: { [key: string]: string[] } = {
    Queue: ['call_queue'],
    Customer: ['customer_number'],
    Agent: ['call_agent_id', 'agent_name'],
    Timestamp: ['call_recording_timestamp'],
    Duration: ['call_recording_duration_secs'],
    Sentiment: ['sentiment', 'sentiment_per_min'],
    Motives: ['motive'],
    RCCs: ['rcc_required_count', 'rcc_present_count', 'rcc_hit_count', 'rcc_miss_count', 'rcc'],
    ANI: ['call_ani'],
    'Releasing Party': ['call_releasing_party'],
    Type: ['interaction_type'],
    Direction: ['call_direction'],
    Offers: ['offers'],
    Orders: ['call_order'],
    Amounts: ['amount'],
  };

  public readonly defaultColumns: string[] = [
    'Queue',
    'Customer',
    'Agent',
    'Timestamp',
    'Duration',
  ];

  private _page = 1;

  private destroy$ = new Subject<void>();
  private pageUpdates$ = new ReplaySubject<PageNumbers>(1);

  private timelineChart: anychart.charts.Stock;
  private chartData: anychart.data.Table;

  public columnOrder: string[] = [];
  public columnStates: { [key: string]: ColumnState } = {};

  public loading = true;
  public pagination: PaginationResult;
  public data: InteractionFormatted[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public chartLoading = true;
  public chartError?: string | unknown;
  public chartWarn?: string | unknown;

  public get notSelectedColumns(): string[] {
    return Object.keys(this.columnMappings).filter((x) => this.columnOrder.indexOf(x) === -1);
  }

  public get page(): number {
    return this._page;
  }

  public set page(v: number) {
    if (v && this._page !== v) {
      this._page = v;

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page: v },
        queryParamsHandling: 'merge',
      });
    }
  }

  @ViewChild('timelineChart')
  set timelineContainer(v: ElementRef<HTMLDivElement>) {
    if (v) {
      this.timelineChart.container(v.nativeElement).draw();
    }
  }

  constructor(
    private chartService: ChartService,
    private route: ActivatedRoute,
    private router: Router,
    private userDataService: UserDataService,
    private filterService: FiltersService,
    private dateFnsConfig: DateFnsConfigurationService
  ) {}

  ngOnInit(): void {
    this.timelineChart = anychart.stock().padding(0);
    this.timelineChart.plot().enabled(false);
    this.chartData = anychart.data.table();

    const scroller = this.timelineChart.scroller().height('100%');

    const mapping = this.chartData.mapAs({ value: 1 });
    scroller.column(mapping);

    // set major labels text format
    scroller
      .xAxis()
      .labels()
      // tslint:disable-next-line: space-before-function-paren
      .format(function (): string {
        return anychart.format.dateTime(this.tickValue, 'yyyy');
      })
      .fontColor('#000000')
      .fontSize(9);

    // set minor labels text format
    scroller
      .xAxis()
      .minorLabels()
      // tslint:disable-next-line: space-before-function-paren
      .format(function (): string {
        return anychart.format.dateTime(this.tickValue, 'MMM, d');
      })
      .fontColor('#000000')
      .fontSize(9);

    this.timelineChart
      .title()
      .text('Loading timeline...')
      .fontFamily(
        // tslint:disable-next-line: max-line-length
        'Poppins, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Oxygen, Ubuntu, Cantarell, Fira Sans, Droid Sans, Helvetica Neue, sans-serif'
      )
      .padding(0, 0, 10, 0);

    this.timelineChart.listen('selectedrangechange', () => {
      const range = this.timelineChart.getSelectedRange();

      const start = anychart.format.parseDateTime(range.firstSelected);
      const end = anychart.format.parseDateTime(range.lastSelected);

      if (start && end) {
        this.timelineChart.title(
          format(start, 'PP', { locale: this.dateFnsConfig.locale() }) +
            ' to ' +
            format(end, 'PP', { locale: this.dateFnsConfig.locale() })
        );
      }
    });

    this.timelineChart.listen('selectedrangechangefinish', () => {
      const range = this.timelineChart.getSelectedRange();
      this.filterService.from = new Date(range.firstSelected);
      this.filterService.to = new Date(range.lastSelected);
      this.filterService.updateFilters();
    });

    Object.keys(this.columnMappings).forEach((x) => (this.columnStates[x] = { loading: false }));

    this.userDataService.currentSession.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (
        !Array.isArray(data?.interactionColumns) ||
        typeof data.interactionColumns[0] !== 'string'
      ) {
        this.columnOrder = this.defaultColumns;
      } else {
        this.columnOrder = data.interactionColumns;
      }
    });

    this.chartService
      .getChart<{
        rowId: number;
        call_recording_date: string;
        interaction_count: string;
      }>(
        'dynamic_bi',
        undefined,
        of({
          chart_config: [
            {
              config_item: 'attribute_list',
              config_value: ['call_recording_id', 'call_recording_date'],
            },
            { config_item: 'dimension_list', config_value: ['call_recording_date'] },
            {
              config_item: 'function_list',
              config_value: ['count(call_recording_id) as interaction_count'],
            },
            { config_item: 'sort_order', config_value: ['call_recording_date'] },
          ],
          user_filters: emptyDatefilters,
        })
      )
      .pipe(
        loadingMap((data) => data.map((x) => [x.call_recording_date, x.interaction_count])),
        loadingTap((data) => {
          this.chartData.addData(data);

          this.timelineChart.selectRange(this.filterService.from, this.filterService.to);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.chartLoading = result.loading;
        this.chartError = result.error;
        this.chartWarn = result.warn;
      });

    this.chartService
      .getChart<InteractionUnformatted>(
        'interaction_list',
        this.pageUpdates$,
        this.userDataService.currentSession.pipe(
          map((data) => {
            // Use default columns if user doesn't have anything in their config
            const configValue = (data.interactionColumns ?? this.defaultColumns)
              .map((x) => this.columnMappings[x])
              .reduce((a, b) => a.concat(b))
              .concat(['call_recording_id']);

            // require the timestamp all the time,
            // even if the user deselects it
            if (this.columnOrder.indexOf('Timestamp') === -1) {
              configValue.push('call_recording_timestamp');
            }

            if (this.columnOrder.indexOf('Type') === -1) {
              configValue.push('interaction_type');
            }

            if (this.columnOrder.indexOf('Direction') === -1) {
              configValue.push('call_direction');
            }

            const overrides: Overrides = {
              chart_config: [
                { config_item: 'attribute_list', config_value: configValue },
                { config_item: 'function_list', config_value: configValue },
              ],
              user_filters: [],
            };

            return overrides;
          })
        )
      )
      .pipe(
        pagniationTap((pagination) => (this.pagination = pagination)),
        loadingTap((data) => (this.data = data.map(formatInteraction))),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        Object.values(this.columnStates).forEach((x) => (x.loading = false));
        this.loading = result.loading;
        this.error = result.error;
        this.warn = result.warn;

        if (this.error || this.warn) {
          this.page = 1;
        }
      });

    this.route.queryParamMap
      .pipe(
        map((params) => +params.get('page')),
        filter((page) => page > 0),
        startWith(1),
        takeUntil(this.destroy$)
      )
      .subscribe((page) => {
        this._page = page || 1;
        this.pageUpdates$.next({ page, pageSize: 10 });
      });
  }

  ngOnDestroy(): void {
    this.pageUpdates$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public rows(rows: string): string {
    return rows.replace('-', ' <span class="text-gray-500">to</span> ');
  }

  public setColumnState(column: string, state: boolean): void {
    this.columnStates[column].loading = true;

    if (state) {
      this.columnOrder.push(column);
    } else {
      const index = this.columnOrder.indexOf(column);
      this.columnOrder.splice(index, 1);
    }

    this.updateColumns();
  }

  public columnOrderChanges(event: CdkDragDrop<ColumnState[]>): void {
    this.columnOrder.forEach((column) => {
      this.columnStates[column].loading = true;
    });

    moveItemInArray(this.columnOrder, event.previousIndex, event.currentIndex);

    this.updateColumns();
  }

  public resetColumns(): void {
    this.columnOrder = this.defaultColumns;
    this.updateColumns();
  }

  private updateColumns(): void {
    if (this.columnOrder.length === 0) {
      return;
    }

    this.userDataService.updateInteractionColumns(this.columnOrder);
  }
}
