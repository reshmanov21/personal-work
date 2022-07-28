import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { faClock } from '@fortawesome/free-regular-svg-icons';
import {
  faCheck,
  faChevronLeft,
  faChevronRight,
  faCode,
  faExclamationCircle,
  faExclamationTriangle,
  faFilter,
  faSort,
  faSortAmountDown,
  faSortAmountUp,
  faStepBackward,
  faStopwatch,
} from '@fortawesome/free-solid-svg-icons';
import { Observable, of, Subject } from 'rxjs';
import { startWith, switchMap, takeUntil } from 'rxjs/operators';
import { loadingTap, pagniationTap } from 'src/app/map-with-loading';
import { Pagination } from 'src/app/models/filters-system';
import { Loadable } from 'src/app/models/loading';
import {
  AdminFilterSystemService,
  FilterNames,
} from 'src/app/services/admin-filter-system.service';
import { JsonViewerComponent } from './json-viewer/json-viewer.component';

export interface SessionData {
  user_id: string;
  session_id: string;
  session_start: string;
  session_end: string;
  session_time: string;
  first_log_key: number;
  last_log_key: number;
  total_log_entries: number;
  count_success: number;
  count_notice: number;
  count_error: number;
  average_response_time: string;
  min_response_time: string;
  max_response_time: string;
  count_api: number;
  api_calls: string[];
  count_chart: number;
  chart_names?: string[];
  count_filter?: number;
  filter_list?: string[];
  column_list?: string[];
}

@Component({
  selector: 'app-sessions',
  templateUrl: './sessions.component.html',
  styleUrls: ['./sessions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionsComponent implements OnDestroy {
  faChevronLeft = faChevronLeft;
  faChevronRight = faChevronRight;
  faStepBackwards = faStepBackward;
  faFilter = faFilter;
  faClock = faClock;
  faStopwatch = faStopwatch;
  faExclamationTriangle = faExclamationTriangle;
  faExclamationCircle = faExclamationCircle;
  faCheck = faCheck;
  faSortAmountUp = faSortAmountUp;
  faSortAmountDown = faSortAmountDown;
  faSort = faSort;
  faCode = faCode;

  private readonly destroy$ = new Subject<void>();
  private readonly pagination$ = new Subject<Pagination>();

  public readonly pageSizes = [5, 10, 20, 30, 50];

  public page = 1;
  public pageSize = this.pageSizes[2];
  public totalPages = 1;
  public totalRows = 0;

  private instance: OverlayRef;

  public list: SessionData[];

  public list$: Observable<Loadable<unknown>>;

  public sessionId: string;

  constructor(
    public filterSystem: AdminFilterSystemService,
    private overlay: Overlay,
    private viewContainerRef: ViewContainerRef,
    private bottomSheet: MatBottomSheet
  ) {
    this.list$ = this.filterSystem.filtersUpdated$.pipe(
      switchMap((filterChanges) => {
        this.destroyView();

        if (filterChanges.loading) {
          return of({ loading: true });
        }

        this.page = 1;
        this.totalPages = 0;
        this.totalRows = 0;

        return this.filterSystem.getChart<SessionData>(
          'Sessions',
          this.pagination$.pipe(startWith({ page: this.page, pageSize: this.pageSize }))
        );
      }),
      loadingTap((list: SessionData[]) => (this.list = list)),
      pagniationTap((pagination) => {
        this.page = +pagination.page.split(' of ')[0] || 1;
        this.totalPages = +pagination.totalPages || 1;
        this.totalRows = +pagination.totalRows || 0;
      }),
      takeUntil(this.destroy$)
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public selectSession(sessionId: string, template: TemplateRef<any>): void {
    this.sessionId = sessionId;

    if (!this.instance) {
      this.instance = this.overlay.create();
      this.instance.attach(new TemplatePortal(template, this.viewContainerRef));
    }
  }

  public setUser(userId: string): void {
    this.filterSystem.setFilter(FilterNames.query_user_id, userId);
    this.filterSystem.updateFilters();
  }

  public destroyView(): void {
    this.instance?.dispose();
    this.instance = undefined;
  }

  public viewItem(item: SessionData): void {
    this.bottomSheet.open(JsonViewerComponent, { data: item });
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

  private updatePagination(): void {
    this.pagination$.next({ page: this.page, pageSize: this.pageSize });
  }
}
