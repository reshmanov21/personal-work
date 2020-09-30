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
  faGripLinesVertical,
  faSort,
  faSortDown,
  faSortUp,
  faStepBackward,
  faHashtag,
  faFileInvoice
} from '@fortawesome/free-solid-svg-icons';

import { ChartService, PageNumbers, Overrides } from 'src/app/services/chart.service';

import { pagniationTap, loadingTap } from 'src/app/map-with-loading';
import { Subject, of, Observable, combineLatest } from 'rxjs';
import { takeUntil, startWith, tap, take, switchMap } from 'rxjs/operators';
import { UserDataService } from 'src/app/services/user-data.service';
import { moveItemInArray, CdkDragDrop } from '@angular/cdk/drag-drop';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';
import { SortDirection } from '@angular/material/sort';
import { FormControl } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

import Fuse from 'fuse.js';
import { FiltersService } from 'src/app/services/filters.service';
import { KnownChartData } from 'src/app/models/interaction';
import { Router } from '@angular/router';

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
  faGripLinesVertical = faGripLinesVertical;
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;
  faHashtag = faHashtag;
  faFileInvoice = faFileInvoice;

  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();
  private readonly update$ = new Subject<void>();

  public readonly pageSizes = [5, 10, 20, 30, 50];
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
  public data: KnownChartData[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public notSelectedColumnsRefinementControl = new FormControl();
  public notSelectedColumns: { name: FilterNames; alias: string }[] = [];
  public filteredNotSelectedColumns: { name: FilterNames; alias: string }[] = [];

  public page = this.userDataService.interactionPage || 1;
  public pageSize = this.pageSizes[2];
  public totalPages = 1;
  public totalRows = 0;
  public selectedTab = 0;

  constructor(
    public dictionary: DataDictionaryService,
    private router: Router,
    private chartService: ChartService,
    private filtersService: FiltersService,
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
          combineLatest([this.filtersService.filterChanges$, this.userDataService.currentSession$])
        ),
        switchMap(([filterChanges, userData]) => {
          if (filterChanges.loading) {
            return of({ loading: true });
          }

          this.page = this.userDataService.interactionPage || 1;
          this.totalPages = 0;
          this.totalRows = 0;

          this.userDataService.interactionPage = undefined;

          if (
            !Array.isArray(userData?.interactionColumns) ||
            typeof userData.interactionColumns[0] !== 'string'
          ) {
            this.columnOrder = this.defaultColumns;
          } else {
            const allowedColumns = Object.keys(this.columnMappings);
            this.columnOrder = userData.interactionColumns.filter((x) =>
              allowedColumns.includes(x)
            );
          }

          if (userData?.sort) {
            this.sort = userData.sort;
          }

          if (userData?.sortOn) {
            this.sortOn = userData.sortOn;
          }

          this.setNotSelectedColumns();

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
            sort = `${this.sortOn} ${this.sort} nulls last`;
          }

          const overrides: Overrides = {
            chart_config: [
              { config_item: 'attribute_list', config_value: configValues },
              { config_item: 'function_list', config_value: configValues },
              { config_item: 'sort_order', config_value: sort },
            ],
            user_filters: [],
          };

          return this.update$.pipe(
            startWith([undefined]),
            switchMap(() =>
              this.chartService.getChartWithNoUpdates(
                'interaction_list',
                { page: this.page, pageSize: this.pageSize },
                overrides
              )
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
        Object.values(this.columnStates).forEach((x) => (x.loading = false));
        this.loading = result.loading;
        this.error = result.error;
        this.warn = result.warn;

        if (this.error || this.warn) {
          this.page = 1;
          this.totalPages = 1;
        }

        this.cd.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.update$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public goToInteraction(interaction: KnownChartData): void {
    this.userDataService.interactionPage = this.page;
    this.router.navigate(['/interactions', interaction.call_recording_id]);
  }

  public firstPage(): void {
    this.page = 1;
    this.update$.next();
  }

  public previousPage(): void {
    this.page = Math.max(1, --this.page);
    this.update$.next();
  }

  public nextPage(): void {
    this.page = Math.min(this.totalPages, ++this.page);
    this.update$.next();
  }

  public updatePageSize(pageSize: string): void {
    this.page = 1;
    this.pageSize = +pageSize || this.pageSizes[2];
    this.update$.next();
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
