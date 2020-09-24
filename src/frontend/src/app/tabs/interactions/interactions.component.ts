import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';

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
  faSort,
  faSortDown,
  faSortUp,
} from '@fortawesome/free-solid-svg-icons';

import { ChartService, PageNumbers, Overrides } from 'src/app/services/chart.service';

import { pagniationTap, loadingTap } from 'src/app/map-with-loading';
import { Subject, ReplaySubject, of, Observable } from 'rxjs';
import { takeUntil, map, startWith, filter, tap, take, switchMap } from 'rxjs/operators';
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
import { SortDirection } from '@angular/material/sort';
import { FormControl } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

import Fuse from 'fuse.js';

type ColumnStates = { [key in FilterNames]?: ColumnState };
type ColumnMappings = { [key in FilterNames]?: FilterNames[] };

export interface ColumnState {
  loading: boolean;
}

@Component({
  selector: 'app-interactions',
  templateUrl: './interactions.component.html',
  styleUrls: ['./interactions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;

  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();
  private pageUpdates$ = new ReplaySubject<PageNumbers>(1);

  public readonly totalAllowedPages = 20;

  public readonly pageSizes = [5, 10, 20, 30, 50];
  public readonly pageSize = new FormControl(this.pageSizes[1]);
  public readonly columnMappings: ColumnMappings = {};

  public readonly defaultColumns: FilterNames[] = [
    FilterNames.call_queue,
    FilterNames.customer_number,
    FilterNames.agent_name,
    FilterNames.call_recording_timestamp,
    FilterNames.call_recording_duration_secs,
  ];

  public sort: SortDirection = '';
  public sortOn: FilterNames;

  public readonly frequentContactsPagination: Observable<PageNumbers> = of({
    page: 1,
    pageSize: 10,
  });

  public columnOrder: FilterNames[] = [];
  public columnStates: ColumnStates = {};

  public loading = true;
  public pagination: PaginationResult;
  public data: InteractionFormatted[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public notSelectedColumnsRefinementControl = new FormControl();
  public notSelectedColumns: { name: FilterNames; alias: string }[] = [];
  public filteredNotSelectedColumns$ = this.notSelectedColumnsRefinementControl.valueChanges.pipe(
    map((value) => {
      if (!!value) {
        return new Fuse(this.notSelectedColumns, {
          threshold: 0.2,
          keys: ['alias', 'name'],
        })
          .search(value)
          .map((x) => x.item);
      } else {
        return this.notSelectedColumns;
      }
    })
  );

  public page = 1;
  public numberOfPages = 1;
  public selectedTab = 0;

  constructor(
    public dictionary: DataDictionaryService,
    private chartService: ChartService,
    private route: ActivatedRoute,
    private router: Router,
    private userDataService: UserDataService,
    private cd: ChangeDetectorRef
  ) {
    this.columnMappings[FilterNames.agent_name] = [
      FilterNames.call_agent_id,
      FilterNames.agent_name,
    ];
    this.columnMappings[FilterNames.sentiment] = [
      FilterNames.sentiment,
      FilterNames.sentiment_per_min,
    ];
    this.columnMappings[FilterNames.rcc] = [
      FilterNames.rcc_required_count,
      FilterNames.rcc_present_count,
      FilterNames.rcc_hit_count,
      FilterNames.rcc_miss_count,
      FilterNames.rcc,
    ];
  }

  ngOnInit(): void {
    this.dictionary.loaded$
      .pipe(
        take(1),
        tap(() => {
          const existingMappings = Object.values(this.columnMappings).reduce((prev, current) =>
            current.concat(prev)
          );

          this.dictionary.dictionary.forEach((dictionaryItem) => {
            if (
              !this.columnMappings[dictionaryItem.data_field] &&
              !existingMappings.some((x) => x === dictionaryItem.data_field) &&
              dictionaryItem.data_format !== 'jsonb_mapped_field'
            ) {
              this.columnMappings[dictionaryItem.data_field] = [dictionaryItem.data_field];
            }
          });

          Object.keys(this.columnMappings).forEach(
            (x) => (this.columnStates[x] = { loading: false })
          );
        }),
        switchMap(() =>
          this.chartService.getChart<InteractionUnformatted>(
            'interaction_list',
            this.pageUpdates$,
            this.userDataService.currentSession$.pipe(
              tap((data) => {
                if (
                  !Array.isArray(data?.interactionColumns) ||
                  typeof data.interactionColumns[0] !== 'string'
                ) {
                  this.columnOrder = this.defaultColumns;
                } else {
                  const allowedColumns = Object.keys(this.columnMappings);
                  this.columnOrder = data.interactionColumns.filter((x) =>
                    allowedColumns.includes(x)
                  );
                }

                if (data?.sort) {
                  this.sort = data.sort;
                }

                if (data?.sortOn) {
                  this.sortOn = data.sortOn;
                }

                this.setNotSelectedColumns();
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

                let sort: string = null;

                if (this.sortOn && this.sort) {
                  sort = `${this.sortOn} ${this.sort}`;
                }

                const overrides: Overrides = {
                  chart_config: [
                    { config_item: 'attribute_list', config_value: configValues },
                    { config_item: 'function_list', config_value: configValues },
                    { config_item: 'sort_order', config_value: sort },
                  ],
                  user_filters: [],
                };

                return overrides;
              })
            )
          )
        ),
        pagniationTap((pagination) => {
          this.numberOfPages = Math.min(this.totalAllowedPages, +pagination.totalPages);
          this.pagination = pagination;
        }),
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
          this.numberOfPages = 1;
        }

        this.cd.detectChanges();
      });

    this.pageSize.valueChanges
      .pipe(
        map((x) => +x),
        takeUntil(this.destroy$)
      )
      .subscribe((pageSize) => {
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { pageSize },
          queryParamsHandling: 'merge',
        });
      });

    this.route.queryParamMap
      .pipe(
        map((params) => [+params.get('page'), +params.get('pageSize')]),
        filter(([page]) => page > 0),
        startWith([1, this.pageSize.value]),
        takeUntil(this.destroy$)
      )
      .subscribe(([page, pageSize]) => {
        this.page = page || 1;

        if (pageSize > 0) {
          this.pageSize.setValue(Math.min(pageSize, this.pageSizes[this.pageSizes.length - 1]), {
            emitEvent: false,
          });
        } else {
          pageSize = this.pageSize.value;
        }

        this.pageUpdates$.next({ page, pageSize });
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

  public setColumnState(column: FilterNames, state: boolean): void {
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
    this.sort = '';
    this.sortOn = undefined;
    this.updateColumns();
  }

  public performSort(column: FilterNames): void {
    if (!this.sortOn) {
      this.sortOn = column;
      this.sort = 'asc';
      this.updateUserDataService();
      return;
    }

    if (this.sortOn === column) {
      if (this.sort === '') {
        this.sort = 'asc';
      } else if (this.sort === 'asc') {
        this.sort = 'desc';
      } else {
        this.sort = '';
        this.sortOn = undefined;
      }
    } else {
      this.sortOn = column;
    }

    this.updateUserDataService();
  }

  private updateColumns(): void {
    if (this.columnOrder.length === 0) {
      return;
    }

    this.updateUserDataService();
    this.setNotSelectedColumns();
  }

  private updateUserDataService(): void {
    this.userDataService.updateUserData({
      interactionColumns: this.columnOrder,
      sort: this.sort,
      sortOn: this.sortOn,
    });
  }

  private setNotSelectedColumns(): void {
    this.notSelectedColumns = (Object.keys(this.columnMappings) as FilterNames[])
      .filter((x) => this.columnOrder.indexOf(x) === -1)
      .map((x) => ({ name: x, alias: this.dictionary.singularAliasOf[x] }))
      .sort((a, b) => a.alias.localeCompare(b.alias));

    this.notSelectedColumnsRefinementControl.setValue(
      this.notSelectedColumnsRefinementControl.value
    );
  }
}
