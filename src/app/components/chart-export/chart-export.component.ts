import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import {
  faCheck,
  faHourglassStart,
  faInfoCircle,
  faSpinner,
  faTimesCircle,
} from '@fortawesome/free-solid-svg-icons';
import { NEVER, Subject, timer } from 'rxjs';
import { switchMap, take, takeUntil, tap } from 'rxjs/operators';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import {
  ChartConfig,
  Export,
  FilterSystem,
  Pagination,
} from 'src/app/models/filters-system';
import { databaseError } from 'src/app/models/utils';
import { Download } from 'src/app/services/download.service';
import { ErrorService } from 'src/app/services/error.service';

export interface ChartExportBottomSheetInjectionData {
  callRecordingId: string;
  chartName: string;
  pagination: Pagination;
  overrides: Partial<ChartConfig & unknown> & { export_config?: Export };
}

@Component({
  selector: 'app-chart-export',
  templateUrl: './chart-export.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartExportComponent implements OnInit, OnDestroy {
  faSpinner = faSpinner;
  faCheck = faCheck;
  faInfoCircle = faInfoCircle;
  faHourglassStart = faHourglassStart;
  faTimesCircle = faTimesCircle;

  private destroy$ = new Subject<void>();

  public step = 0;
  public download: Download;
  public manualDownload: string;
  public error: number;

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA)
    public readonly item: Partial<ChartExportBottomSheetInjectionData>,
    @Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem,
    private readonly bottomSheetRef: MatBottomSheetRef,
    private readonly errorService: ErrorService,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.bottomSheetRef.disableClose = true;

    timer(800)
      .pipe(
        take(1),
        tap(() => {
          this.step = 1;
          this.cd.markForCheck();
        }),
        switchMap(() => {
          if (this.item.callRecordingId) {
            return this.filterSystem.exportTranscript(this.item.callRecordingId);
          } else if (this.item.overrides?.export_config?.user_id) {
            // existing item, put update.
            return this.filterSystem.saveExport(
              this.item.overrides.export_config.export_name,
              this.item.overrides.export_config
            );
          } else {
            return this.filterSystem.newExport(
              this.item.chartName,
              this.item.pagination,
              this.item.overrides
            );
          }
        }),
        tap(() => {
          this.step = 2;
          this.cd.markForCheck();
        }),
        switchMap((result) => {
          const error = databaseError(result);

          if (error) {
            throw error;
          }

          if (!result.S3PresignedUrl) {
            console.error(
              'Attempted to get download url but ended up getting',
              result,
              'looked for S3PresignedUrl but did not find it'
            );

            // tslint:disable-next-line: no-string-throw
            throw 'Unexpected result while grabbing download url, please see log for details';
          }

          this.bottomSheetRef.disableClose = false;
          this.manualDownload = result.S3PresignedUrl;
          location.href = result.S3PresignedUrl;
          this.step = 3;
          this.cd.markForCheck();

          return NEVER;

          // TODO: Get filename working using download service
          // return this.downloadService.download(result.S3PresignedUrl).pipe(
          //   catchError((error) => {
          //     this.bottomSheetRef.disableClose = false;
          //     this.manualDownload = result.S3PresignedUrl;
          //     location.href = result.S3PresignedUrl;
          //     this.step = 3;
          //     this.cd.markForCheck();
          //     return NEVER;
          //   })
          // );
        }),
        tap(() => {
          // TODO: Get filename working using download service
          // this.download = download;
          // if (download.state === 'DONE') {
          //   this.bottomSheetRef.disableClose = false;
          // }
          // this.cd.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe(
        () => {},
        (error) => {
          this.error = this.step;

          this.errorService.setError('There was an issue downloading your export', {
            details: error,
          });

          this.bottomSheetRef.disableClose = false;
          this.cd.markForCheck();

          this.step = 4;
        }
      );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
