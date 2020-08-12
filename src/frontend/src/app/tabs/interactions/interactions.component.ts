import { Component, OnInit, OnDestroy } from '@angular/core';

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

import { ChartService, PageNumbers, Overrides } from 'src/app/services/chart.service';

import { pagniationTap, loadingTap } from 'src/app/map-with-loading';
import { Subject, ReplaySubject } from 'rxjs';
import { takeUntil, map, startWith, filter, tap } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { PaginationResult } from 'src/app/models/api-results';
import { UserDataService } from 'src/app/services/user-data.service';
import { moveItemInArray, CdkDragDrop } from '@angular/cdk/drag-drop';
import {
  InteractionFormatted,
  InteractionUnformatted,
  formatInteraction,
} from 'src/app/models/interaction';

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

  private readonly destroy$ = new Subject<void>();
  private pageUpdates$ = new ReplaySubject<PageNumbers>(1);

  public columnOrder: string[] = [];
  public columnStates: { [key: string]: ColumnState } = {};

  public loading = true;
  public pagination: PaginationResult;
  public data: InteractionFormatted[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public notSelectedColumns: string[] = [];

  public page = 1;

  constructor(
    private chartService: ChartService,
    private route: ActivatedRoute,
    private router: Router,
    private userDataService: UserDataService
  ) {}

  ngOnInit(): void {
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

      this.notSelectedColumns = Object.keys(this.columnMappings).filter(
        (x) => this.columnOrder.indexOf(x) === -1
      );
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
        this.page = page || 1;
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

  public setPage(page: number): void {
    if (page && this.page !== page) {
      this.page = page;

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page },
        queryParamsHandling: 'merge',
      });
    }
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

    this.notSelectedColumns = Object.keys(this.columnMappings).filter(
      (x) => this.columnOrder.indexOf(x) === -1
    );
  }
}
