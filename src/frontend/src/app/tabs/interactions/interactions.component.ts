import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';

import {
  faAngleDown,
  faAngleUp,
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
  faSpinner,
  faTimes,
  faUndo,
} from '@fortawesome/free-solid-svg-icons';

import { pagniationTap, loadingTap } from 'src/app/map-with-loading';
import { Subject, of, Observable } from 'rxjs';
import {
  takeUntil,
  startWith,
  switchMap,
  debounceTime,
  map,
  filter,
  tap,
  shareReplay,
} from 'rxjs/operators';
import { moveItemInArray, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormControl } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

import Fuse from 'fuse.js';
import { KnownChartData } from 'src/app/models/interaction';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FilterNames,
  InteractionFilterSystemService,
} from 'src/app/services/interaction-filter-system.service';
import { ChartConfig, DictionaryItem, Export, Pagination } from 'src/app/models/filters-system';
import { ScrollStrategyOptions } from '@angular/cdk/overlay';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import {
  ChartExportBottomSheetInjectionData,
  ChartExportComponent,
} from 'src/app/components/chart-export/chart-export.component';
import { JsonViewerComponent } from '../admin/sessions/json-viewer/json-viewer.component';
import { Loadable } from 'src/app/models/loading';

export interface ColumnState {
  loading: boolean;
}

const alwaysIncludeColumns = [
  // Required for navigation
  FilterNames.call_recording_id,
  // Required for default order
  FilterNames.call_recording_timestamp,
  // Required for UX
  FilterNames.interaction_type,
  // Required for UX
  FilterNames.call_direction,
];

interface Column {
  item: DictionaryItem<FilterNames>;
  loading: boolean;
  selected: boolean;
}

@Component({
  selector: 'app-interactions',
  templateUrl: './interactions.component.html',
  styleUrls: ['./interactions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InteractionsComponent implements OnInit, OnDestroy {
  faAngleDown = faAngleDown;
  faAngleUp = faAngleUp;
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
  faSpinner = faSpinner;
  faTimes = faTimes;
  faUndo = faUndo;

  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();
  private readonly pagination$ = new Subject<Pagination>();
  private readonly columnChanged$ = new Subject<{ updateTable?: boolean }>();

  private chartConfig: ChartConfig;

  public updates$: Observable<Loadable<KnownChartData[]>>;

  public readonly pageSizes = [5, 10, 20, 30, 50];

  public readonly frequentContactsPagination: Observable<Pagination> = of({
    page: 1,
    pageSize: 10,
  });

  public loading = true;
  public data: KnownChartData[];
  public error?: string | unknown;
  public warn?: string | unknown;

  public notSelectedColumnsRefinementControl = new FormControl();
  public columns: Column[];
  public selectedColumns: Column[];
  public filteredColumns: Column[];

  public page = this.filterSystem.interactionPage || 1;
  public rowStart = 0;
  public rowEnd = 0;

  public pageSize = this.pageSizes[2];
  public totalPages = 1;
  public totalRows = 0;
  public selectedTab = 0;

  public queryParams;

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    public readonly sso: ScrollStrategyOptions,
    private readonly bottomSheet: MatBottomSheet,
    private readonly router: Router,
    private readonly cd: ChangeDetectorRef,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.queryParams = { clientid: params.get('clientid'), accountid: params.get('accountid') };
      // console.log("tab-view params:", this.queryParams)
    });

    this.columns = this.filterSystem.dictionary
      .filter((x) => !x.hidden)
      .map((x) => ({ loading: false, item: x, selected: false }))
      .sort((a, b) => a.item.data_alias_singular.localeCompare(b.item.data_alias_singular));

    this.updates$ = this.filterSystem.getChartConfig('interaction_list').pipe(
      tap((config) => (this.chartConfig = config)),
      tap((config) => {
        let sessionColumns: FilterNames[] = this.filterSystem.sessionData.interactionColumns;

        if (!Array.isArray(sessionColumns) || sessionColumns.length === 0) {
          sessionColumns = config.chart_config
            .filter((x) => x.config_item === 'function_list')
            .map((x) => x.config_value as FilterNames);
        }

        this.selectedColumns = sessionColumns
          .filter((x) => this.columns.find((c) => c.item.data_field === x))
          .map((x) => this.columns.find((c) => c.item.data_field === x));

        this.selectedColumns.forEach((x) => (x.selected = true));
      }),
      switchMap(() => this.filterSystem.filtersUpdated$),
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
              let sort: string = null;

              if (this.filterSystem.sessionData.sort && this.filterSystem.sessionData.sortOn) {
                sort = `${this.filterSystem.sessionData.sortOn} ${this.filterSystem.sessionData.sort} nulls last`;
              }

              const configValues = this.selectedColumns
                .map((x) => x.item.data_field)
                .concat(alwaysIncludeColumns)
                .filter((x, i, array) => array.indexOf(x) === i);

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
        this.rowStart = +pagination.rows.split('-')[0] || 0;
        this.rowEnd = +pagination.rows.split('-')[1] || 0;
        this.totalPages = +pagination.totalPages || 1;
        this.totalRows = +pagination.totalRows || 0;
      }),
      loadingTap((data: KnownChartData[]) => (this.data = data)),
      tap((result) => {
        this.loading = result.loading;
        this.error = result.error;
        this.warn = result.warn;

        if (this.error || this.warn) {
          this.page = 1;
          this.totalPages = 1;
        }

        this.cd.detectChanges();

        setTimeout(() => this.cd.detectChanges());
      }),
      takeUntil(this.destroy$),
      shareReplay(1)
    );

    this.notSelectedColumnsRefinementControl.valueChanges
      .pipe(startWith(''), takeUntil(this.destroy$))
      .subscribe((value) => {
        if (!!value) {
          this.filteredColumns = new Fuse(this.columns, {
            threshold: 0.2,
            keys: ['item.data_alias_singular', 'item.data_field_alias', 'item.data_field'],
          })
            .search(value)
            .map((x) => x.item);
        } else {
          this.filteredColumns = this.columns;
        }

        this.cd.markForCheck();
      });

    this.columnChanged$
      .pipe(
        debounceTime(1000),
        switchMap(() => this.filterSystem.updateSessionData()),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.columns.forEach((x) => (x.loading = false));
        this.cd.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.pagination$.complete();
    this.columnChanged$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public goToInteraction(interaction: KnownChartData): void {
    this.filterSystem.interactionPage = this.page;
    this.router.navigate(['/interactions', interaction.call_recording_id], {queryParams: this.queryParams});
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

  public setColumnState(column: Column, state: boolean): void {
    column.loading = true;
    column.selected = state;

    if (state) {
      this.selectedColumns.push(column);
    } else {
      this.selectedColumns = this.selectedColumns.filter((x) => x !== column);

      if (this.filterSystem.sessionData.sortOn === column.item.data_field) {
        this.filterSystem.sessionData.sortOn = undefined;
        this.filterSystem.sessionData.sort = '';
        state = true;
      }
    }

    this.filterSystem.sessionData.interactionColumns = this.selectedColumns.map(
      (x) => x.item.data_field
    );

    this.columnChanged$.next({ updateTable: state });
  }

  public columnOrderChanges(event: CdkDragDrop<ColumnState[]>): void {
    this.selectedColumns.forEach((column) => {
      column.loading = true;
    });

    moveItemInArray(this.selectedColumns, event.previousIndex, event.currentIndex);

    this.filterSystem.sessionData.interactionColumns = this.selectedColumns.map(
      (x) => x.item.data_field
    );

    this.columnChanged$.next({ updateTable: false });
  }

  public resetColumns(): void {
    this.columns.forEach((column) => {
      column.loading = true;
      column.selected = false;
    });

    this.selectedColumns = this.chartConfig.chart_config
      .filter((x) => x.config_item === 'function_list')
      .map((x) => this.columns.find((c) => c.item.data_field === x.config_value));

    this.selectedColumns.forEach((x) => (x.selected = true));

    this.filterSystem.sessionData.interactionColumns = undefined;
    this.filterSystem.sessionData.sort = '';
    this.filterSystem.sessionData.sortOn = undefined;

    this.columnChanged$.next({ updateTable: true });
  }

  public performSort(column: Column): void {
    this.loading = true;

    if (!this.filterSystem.sessionData.sortOn) {
      this.filterSystem.sessionData.sortOn = column.item.data_field;
      this.filterSystem.sessionData.sort = 'asc';
      this.columnChanged$.next({ updateTable: true });
      return;
    }

    if (this.filterSystem.sessionData.sortOn === column.item.data_field) {
      if (this.filterSystem.sessionData.sort === '') {
        this.filterSystem.sessionData.sort = 'asc';
      } else if (this.filterSystem.sessionData.sort === 'asc') {
        this.filterSystem.sessionData.sort = 'desc';
      } else {
        this.filterSystem.sessionData.sort = '';
        this.filterSystem.sessionData.sortOn = undefined;
      }
    } else {
      this.filterSystem.sessionData.sortOn = column.item.data_field;
    }

    this.columnChanged$.next({ updateTable: true });
  }

  public exportData(): Observable<unknown> {
    const configValues = this.selectedColumns
      .map((x) => x.item.data_field)
      .concat(alwaysIncludeColumns)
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
      export_config: {
        exclude_fields: alwaysIncludeColumns.filter(
          (x) => !this.selectedColumns.some((s) => s.item.data_field === x)
        ),
      } as Export,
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

  public isObject(obj: unknown): boolean {
    return !!obj && typeof obj === 'object';
  }

  public viewObject(obj: unknown): void {
    this.bottomSheet.open(JsonViewerComponent, { data: obj });
  }

  private updatePagination(): void {
    this.pagination$.next({ page: this.page, pageSize: this.pageSize });
  }
}
