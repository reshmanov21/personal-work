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
  DictionaryItem,
  Pagination,
} from 'src/app/models/filters-system';
import { databaseError } from 'src/app/models/utils';
import { Download } from 'src/app/services/download.service';
import { ErrorService } from 'src/app/services/error.service';
import * as FileSaver from 'file-saver';
import { FilterNames } from 'src/app/services/interaction-filter-system.service';

interface Column {
  item: DictionaryItem<FilterNames>;
  loading: boolean;
  selected: boolean;
}

export interface ChartExportBottomSheetInjectionData {
  callRecordingId: string;
  chartName: string;
  pagination: Pagination;
  overrides: Partial<ChartConfig & unknown> & { export_config?: Export };
  columnNames: Column[];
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
          this.exportToCsv(result["chartData"], "dummy")
          return "success";
        }),
        tap(() => {
          // TODO: Get filename working using download service
          // this.download = download;
          // if (download.state === 'DONE') {
          this.bottomSheetRef.disableClose = false;
          // }
          this.step = 3;
          this.cd.markForCheck();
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

  public exportToCsv(rows: object[], fileName: string, columns?: string[]): string {
    if (!rows || !rows.length) {
      return;
    }
    const separator = ',';
    const keys = Object.keys(rows[0]).filter(k => {
      if (columns?.length) {
        return columns.includes(k);
      } else {
        return true;
      }
    });

    const headers = keys.map((k) => this.item.columnNames.find((c) => c.item.data_field === k).item.data_field_alias); 

    const csvContent =
      headers.join(separator) +
      '\n' +
      rows.map(row => {
        return keys.map(k => {
          let cell = row[k] === null || row[k] === undefined ? '' : row[k];
          cell = cell instanceof Date
            ? cell.toLocaleString()
            : cell.toString().replace(/"/g, '""');
          if (cell.search(/("|,|\n)/g) >= 0) {
            cell = `"${cell}"`;
          }

          if(k == 'metrics_hold_time' || k == 'metrics_handling_time' || k == 'metrics_queue_wait_time'
             || k == 'metrics_mute_time' || k == 'metrics_talk_time' || k == 'metrics_call_wrapup_time'
          ) {
            cell = (cell == null || cell == '' || cell == 0 || Number.isNaN(cell)) ? '0' : Math.round(cell/1000);
          }
          return cell;
        }).join(separator);
      }).join('\n');
    this.saveAsFile(csvContent, 'Interaction_list_' + Date.now().toString() + '.csv', 'csv');
  }

  private saveAsFile(buffer: any, fileName: string, fileType: string): void {
    const data: Blob = new Blob([buffer], { type: fileType });
    FileSaver.saveAs(data, fileName);
  }
}
