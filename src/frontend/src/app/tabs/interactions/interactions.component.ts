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

import { pagniationTap, loadingTap, loadingMap } from 'src/app/map-with-loading';
import { Subject, ReplaySubject, of, Observable } from 'rxjs';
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
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';
import { FiltersService } from 'src/app/services/filters.service';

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

  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();
  private pageUpdates$ = new ReplaySubject<PageNumbers>(1);

  public readonly columnMappings: { [key: string]: string[] } = {};

  public readonly defaultColumns: string[] = [
    FilterNames.call_queue,
    FilterNames.customer_number,
    FilterNames.agent_name,
    FilterNames.call_recording_timestamp,
    FilterNames.call_recording_duration_secs,
  ];

  public readonly frequentContactsPagination: Observable<PageNumbers> = of({
    page: 1,
    pageSize: 10,
  });

  public readonly frequentContactsOverrides: Observable<
    Overrides
  > = this.filtersService.filterChanges$.pipe(
    filter((x) => !x.loading),
    map(() => {
      if (this.filtersService.customerNumbers.length > 0) {
        return {} as Overrides;
      } else {
        return {
          chart_config: [],
          user_filters: [
            { filter_name: FilterNames.customer_number, filter_value: '!Is Specified' },
          ],
        };
      }
    })
  );

  public oldColumnNames = [
    'Queue',
    'Customer',
    'Agent',
    'Timestamp',
    'Duration',
    'Sentiment',
    'Motives',
    'RCCs',
    'ANI',
    'Releasing Party',
    'Type',
    'Direction',
    'Offers',
    'Orders',
    'Amounts',
  ];

  public columnOrder: string[] = [];
  public columnStates: { [key: string]: ColumnState } = {};

  public loading = true;
  public pagination: PaginationResult;
  public data: InteractionFormatted[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public notSelectedColumns: string[] = [];

  public page = 1;
  public selectedTab = 0;

  constructor(
    public dictionary: DataDictionaryService,
    private filtersService: FiltersService,
    private chartService: ChartService,
    private route: ActivatedRoute,
    private router: Router,
    private userDataService: UserDataService
  ) {
    this.columnMappings[FilterNames.call_queue] = [FilterNames.call_queue];
    this.columnMappings[FilterNames.customer_number] = [FilterNames.customer_number];
    this.columnMappings[FilterNames.agent_name] = [
      FilterNames.call_agent_id,
      FilterNames.agent_name,
    ];
    this.columnMappings[FilterNames.call_recording_timestamp] = [
      FilterNames.call_recording_timestamp,
    ];
    this.columnMappings[FilterNames.call_recording_duration_secs] = [
      FilterNames.call_recording_duration_secs,
    ];
    this.columnMappings[FilterNames.sentiment] = [
      FilterNames.sentiment,
      FilterNames.sentiment_per_min,
    ];
    this.columnMappings[FilterNames.motive] = [FilterNames.motive];
    this.columnMappings[FilterNames.rcc] = [
      FilterNames.rcc_required_count,
      FilterNames.rcc_present_count,
      FilterNames.rcc_hit_count,
      FilterNames.rcc_miss_count,
      FilterNames.rcc,
    ];
    this.columnMappings[FilterNames.call_ani] = [FilterNames.call_ani];
    this.columnMappings[FilterNames.call_releasing_party] = [FilterNames.call_releasing_party];
    this.columnMappings[FilterNames.interaction_type] = [FilterNames.interaction_type];
    this.columnMappings[FilterNames.call_direction] = [FilterNames.call_direction];
    this.columnMappings[FilterNames.offers] = [FilterNames.offers];
    this.columnMappings[FilterNames.call_order] = [FilterNames.call_order];
    this.columnMappings[FilterNames.amount] = [FilterNames.amount];
  }

  ngOnInit(): void {
    Object.keys(this.columnMappings).forEach((x) => (this.columnStates[x] = { loading: false }));

    this.chartService
      .getChart<InteractionUnformatted>(
        'interaction_list',
        this.pageUpdates$,
        this.userDataService.currentSession$.pipe(
          tap((data) => {
            if (
              !Array.isArray(data?.interactionColumns) ||
              typeof data.interactionColumns[0] !== 'string' ||
              // old state names. Remove them.
              data.interactionColumns.some((x) =>
                this.oldColumnNames.some((oldStateName) => oldStateName === x)
              )
            ) {
              this.columnOrder = this.defaultColumns;
            } else {
              this.columnOrder = data.interactionColumns;
            }

            this.notSelectedColumns = Object.keys(this.columnMappings).filter(
              (x) => this.columnOrder.indexOf(x) === -1
            );
          }),
          map(() => {
            // Use default columns if user doesn't have anything in their config
            const configValues = this.columnOrder
              .map((x) => this.columnMappings[x])
              .reduce((a, b) => a.concat(b))
              // Require these fields all the time for UX
              .concat([
                FilterNames.call_recording_id,
                FilterNames.call_recording_timestamp,
                FilterNames.interaction_type,
                FilterNames.call_direction,
              ])
              .filter((x, i, array) => array.indexOf(x) === i);

            const overrides: Overrides = {
              chart_config: [
                { config_item: 'attribute_list', config_value: configValues },
                { config_item: 'function_list', config_value: configValues },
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
