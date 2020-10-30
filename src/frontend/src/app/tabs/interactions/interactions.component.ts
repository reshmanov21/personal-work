import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';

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
  faGripVertical,
  faSort,
  faSortDown,
  faSortUp,
  faStepBackward,
  faHashtag,
  faFileInvoice,
  faFileExport,
} from '@fortawesome/free-solid-svg-icons';

import { pagniationTap, loadingTap } from 'src/app/map-with-loading';
import { Subject, of, Observable } from 'rxjs';
import {
  takeUntil,
  startWith,
  switchMap,
  switchMapTo,
  debounce,
  debounceTime,
  map,
  filter,
} from 'rxjs/operators';
import { moveItemInArray, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormControl } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

import Fuse from 'fuse.js';
import { KnownChartData } from 'src/app/models/interaction';
import { Router } from '@angular/router';
import {
  FilterNames,
  InteractionFilterSystemService,
} from 'src/app/services/interaction-filter-system.service';
import { Pagination } from 'src/app/models/filters-system';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import {
  ChartExportBottomSheetInjectionData,
  ChartExportComponent,
} from 'src/app/components/chart-export/chart-export.component';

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
  faStepBackwards = faStepBackward;
  faTh = faTh;
  faSignOutAlt = faSignOutAlt;
  faSignInAlt = faSignInAlt;
  faGripVertical = faGripVertical;
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;
  faHashtag = faHashtag;
  faFileInvoice = faFileInvoice;
  faFileExport = faFileExport;

  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();
  private readonly pagination$ = new Subject<Pagination>();
  private readonly columnChanged$ = new Subject<{ updateTable?: boolean }>();

  public columnsIsOpen = false;

  public readonly pageSizes = [5, 10, 20, 30, 50];
  public readonly columnMappings: ColumnMappings = {};

  public readonly defaultColumns: FilterNames[] = [
    FilterNames.call_queue,
    FilterNames.customer_number,
    FilterNames.agent_name,
    FilterNames.call_recording_timestamp,
    FilterNames.call_recording_duration_secs,
  ];

  public readonly frequentContactsPagination: Observable<Pagination> = of({
    page: 1,
    pageSize: 10,
  });

  public columnStates: ColumnStates = {};

  public loading = true;
  public data: KnownChartData[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public notSelectedColumnsRefinementControl = new FormControl();
  public notSelectedColumns: { name: FilterNames; alias: string }[] = [];
  public filteredNotSelectedColumns: { name: FilterNames; alias: string }[] = [];

  public page = this.filterSystem.interactionPage || 1;

  public pageSize = this.pageSizes[2];
  public totalPages = 1;
  public totalRows = 0;
  public selectedTab = 0;

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    public readonly sso: ScrollStrategyOptions,
    private readonly bottomSheet: MatBottomSheet,
    private readonly router: Router,
    private readonly cd: ChangeDetectorRef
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
    this.notSelectedColumnsRefinementControl.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        if (!!value) {
          this.filteredNotSelectedColumns = new Fuse(this.notSelectedColumns, {
            threshold: 0.2,
            keys: ['alias', 'name'],
          })
            .search(value)
            .map((x) => x.item);
        } else {
          this.filteredNotSelectedColumns = this.notSelectedColumns;
        }
      });

    const existingMappings = Object.values(this.columnMappings).reduce((prev, current) =>
      current.concat(prev)
    );

    this.filterSystem.dictionary.forEach((dictionaryItem) => {
      if (
        !this.columnMappings[dictionaryItem.data_field] &&
        !existingMappings.some((x) => x === dictionaryItem.data_field) &&
        dictionaryItem.data_format !== 'jsonb_mapped_field'
      ) {
        this.columnMappings[dictionaryItem.data_field] = [dictionaryItem.data_field];
      }
    });

    Object.keys(this.columnMappings).forEach((x) => (this.columnStates[x] = { loading: false }));

    // Use default columns if user doesn't have anything in their config
    if (!Array.isArray(this.filterSystem.sessionData?.interactionColumns)) {
      this.filterSystem.sessionData.interactionColumns = this.defaultColumns;
    }

    this.setNotSelectedColumns();

    this.filterSystem.filtersUpdated$
      .pipe(
        switchMap((filterChanges) => {
          if (filterChanges.loading) {
            return of({ loading: true });
          }

          this.page = this.filterSystem.interactionPage || 1;
          this.totalPages = 0;
          this.totalRows = 0;

          this.filterSystem.interactionPage = undefined;

          return this.filterSystem.getChart(
            'interaction_list',
            this.pagination$.pipe(startWith({ page: this.page, pageSize: this.pageSize })),
            this.columnChanged$.pipe(
              debounceTime(1000),
              startWith({ updateTable: true }),
              filter((x) => x?.updateTable),
              map(() => {
                const selectedColumns = this.filterSystem.sessionData.interactionColumns.map(
                  (x) => this.columnMappings[x]
                );

                const configValues = (selectedColumns.length > 0
                  ? selectedColumns.reduce((a, b) => a.concat(b))
                  : []
                )
                  // Require these fields all the time for UX
                  .concat([
                    FilterNames.call_recording_id,
                    FilterNames.call_recording_timestamp,
                    FilterNames.interaction_type,
                    FilterNames.call_direction,
                  ])
                  .filter((x, i, array) => array.indexOf(x) === i);

                let sort: string = null;

                if (this.filterSystem.sessionData.sort && this.filterSystem.sessionData.sortOn) {
                  sort = `${this.filterSystem.sessionData.sortOn} ${this.filterSystem.sessionData.sort} nulls last`;
                }

                return {
                  chart_config: [
                    { config_item: 'attribute_list', config_value: configValues },
                    { config_item: 'function_list', config_value: configValues },
                    { config_item: 'sort_order', config_value: sort },
                  ],
                };
              })
            )
          );
        }),
        pagniationTap((pagination) => {
          this.page = +pagination.page.split(' of ')[0] || 1;
          this.totalPages = +pagination.totalPages || 1;
          this.totalRows = +pagination.totalRows || 0;
        }),
        loadingTap((data: KnownChartData[]) => (this.data = data)),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.loading = result.loading;
        this.error = result.error;
        this.warn = result.warn;

        if (this.error || this.warn) {
          this.page = 1;
          this.totalPages = 1;
        }

        this.cd.detectChanges();
      });

    this.columnChanged$
      .pipe(
        debounceTime(1000),
        switchMap(() => this.filterSystem.updateSessionData()),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        Object.values(this.columnStates).forEach((x) => (x.loading = false));
        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.pagination$.complete();
    this.columnChanged$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public toggleColumns(): void {
    this.columnsIsOpen = !this.columnsIsOpen;
    this.cd.markForCheck();
  }

  public detached(): void {
    this.columnsIsOpen = false;
    this.cd.markForCheck();
  }

  public goToInteraction(interaction: KnownChartData): void {
    this.filterSystem.interactionPage = this.page;
    this.router.navigate(['/interactions', interaction.call_recording_id]);
  }

  public firstPage(): void {
    this.page = 1;
    this.updatePagination();
  }

  public previousPage(): void {
    this.page = Math.max(1, --this.page);
    this.updatePagination();
  }

  public nextPage(): void {
    this.page = Math.min(this.totalPages, ++this.page);
    this.updatePagination();
  }

  public updatePageSize(pageSize: string): void {
    this.page = 1;
    this.pageSize = +pageSize || this.pageSizes[2];
    this.updatePagination();
  }

  public setColumnState(column: FilterNames, state: boolean): void {
    this.columnStates[column].loading = true;

    if (state) {
      this.filterSystem.sessionData.interactionColumns.push(column);
      this.columnChanged$.next({ updateTable: true });
    } else {
      const index = this.filterSystem.sessionData.interactionColumns.indexOf(column);
      this.filterSystem.sessionData.interactionColumns.splice(index, 1);
      this.columnChanged$.next();
    }

    this.setNotSelectedColumns();
  }

  public columnOrderChanges(event: CdkDragDrop<ColumnState[]>): void {
    this.filterSystem.sessionData.interactionColumns.forEach((column) => {
      this.columnStates[column].loading = true;
    });

    moveItemInArray(
      this.filterSystem.sessionData.interactionColumns,
      event.previousIndex,
      event.currentIndex
    );

    this.columnChanged$.next();
  }

  public resetColumns(): void {
    this.filterSystem.sessionData.interactionColumns.forEach((column) => {
      this.columnStates[column].loading = true;
    });

    this.filterSystem.sessionData.interactionColumns = this.defaultColumns;
    this.filterSystem.sessionData.sort = '';
    this.filterSystem.sessionData.sortOn = undefined;

    this.columnChanged$.next({ updateTable: true });
    this.setNotSelectedColumns();
  }

  public performSort(column: FilterNames): void {
    this.loading = true;

    if (!this.filterSystem.sessionData.sortOn) {
      this.filterSystem.sessionData.sortOn = column;
      this.filterSystem.sessionData.sort = 'asc';
      this.columnChanged$.next({ updateTable: true });
      return;
    }

    if (this.filterSystem.sessionData.sortOn === column) {
      if (this.filterSystem.sessionData.sort === '') {
        this.filterSystem.sessionData.sort = 'asc';
      } else if (this.filterSystem.sessionData.sort === 'asc') {
        this.filterSystem.sessionData.sort = 'desc';
      } else {
        this.filterSystem.sessionData.sort = '';
        this.filterSystem.sessionData.sortOn = undefined;
      }
    } else {
      this.filterSystem.sessionData.sortOn = column;
    }

    this.columnChanged$.next({ updateTable: true });
  }

  public exportData(): Observable<unknown> {
    const selectedColumns = this.filterSystem.sessionData.interactionColumns.map(
      (x) => this.columnMappings[x]
    );

    const exportColumns = selectedColumns.reduce((a, b) => a.concat(b));

    // Require these fields all the time for default sort
    const configValues = [FilterNames.call_recording_id, FilterNames.call_recording_timestamp]
      .concat(exportColumns)
      .filter((x, i, array) => array.indexOf(x) === i);

    let sort: string = null;

    if (this.filterSystem.sessionData.sort && this.filterSystem.sessionData.sortOn) {
      sort = `${this.filterSystem.sessionData.sortOn} ${this.filterSystem.sessionData.sort} nulls last`;
    }

    const chartConfig = {
      chart_config: [
        { config_item: 'attribute_list', config_value: configValues },
        { config_item: 'function_list', config_value: configValues },
        { config_item: 'sort_order', config_value: sort },
      ],
    };

    return this.bottomSheet
      .open(ChartExportComponent, {
        data: {
          chartName: 'interaction_list',
          overrides: chartConfig,
        } as ChartExportBottomSheetInjectionData,
      })
      .afterDismissed();
  }

  private updatePagination(): void {
    this.pagination$.next({ page: this.page, pageSize: this.pageSize });
  }

  private setNotSelectedColumns(): void {
    this.notSelectedColumns = (Object.keys(this.columnMappings) as FilterNames[])
      .filter((x) => this.filterSystem.sessionData.interactionColumns.indexOf(x) === -1)
      .map((x) => ({ name: x, alias: this.filterSystem.singularAliasOf[x] }))
      .sort((a, b) => a.alias.localeCompare(b.alias));

    this.notSelectedColumnsRefinementControl.setValue(
      this.notSelectedColumnsRefinementControl.value
    );
  }
}
