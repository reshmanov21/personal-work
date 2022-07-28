import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { faArrowRight, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { endOfHour, startOfDay, sub } from 'date-fns';
import { Subject, timer } from 'rxjs';
import { shareReplay, takeUntil } from 'rxjs/operators';
import { loadingMap } from 'src/app/map-with-loading';
import { databaseTimestamp } from 'src/app/models/utils';
import { groupByArray } from 'src/app/models/group-by-array';
import {
  AdminFilterSystemService,
  FilterNames,
} from 'src/app/services/admin-filter-system.service';
import { FormattingOptions, LocaleService } from 'src/app/services/locale.service';
import { UserSettingsService } from 'src/app/services/user-settings.service';
import { HoverState } from './prefix-histogram/prefix-histogram.component';

export interface Import {
  call_metadata_prefix: string;
  hour_received: Date;
  count_metadata_received: number;
  count_transcript_received: number;
  count_tagged_received: number;
  count_matched: number;
  count_missing_transcript: number;
  count_missing_tagged: number;
  count_missing_tagged_and_transcript: number;
  count_orphan_transcript: number;
  min_meta_to_tag: string;
  max_meta_to_tag: string;
  avg_meta_to_tag: string;
  min_meta_to_tran: string;
  max_meta_to_tran: string;
  avg_meta_to_tran: string;
  min_tran_to_tag: string;
  max_tran_to_tag: string;
  avg_tran_to_tag: string;
  percent_matched: number;
}

@Component({
  selector: 'app-ingestion',
  templateUrl: './ingestion.component.html',
  styleUrls: ['./ingestion.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IngestionComponent implements OnDestroy {
  faExclamationTriangle = faExclamationTriangle;
  faArrowRight = faArrowRight;

  private destroy$ = new Subject<void>();

  private tooltipTimeout: number;

  public readonly dateFormat: FormattingOptions = { type: 'date' };

  public readonly from = startOfDay(sub(new Date(), { days: 6 }));
  public readonly to = endOfHour(new Date());

  public readonly matchWarnThreadhold = 0.9;
  public readonly matchErrorThreadhold = 0.8;

  public get now(): Date {
    return new Date();
  }

  public overlayOrigin: CdkOverlayOrigin;
  public activeDate: Date;
  public activeImport: Import;
  public selectedTab = 0;

  public imports$ = this.filterSystem
    .getChart<Import>(
      'Imports',
      { page: 1, pageSize: 1_000_000 },
      {
        admin_filters: [
          {
            filter_name: FilterNames.date_from,
            filter_value: this.from.toISOString(),
          },
          {
            filter_name: FilterNames.date_to,
            filter_value: this.to.toISOString(),
          },
        ],
      }
    )
    .pipe(
      loadingMap((imports) => {
        return groupByArray(
          imports.map(
            (x) =>
              ({
                ...x,
                hour_received: databaseTimestamp(x.hour_received as any),
              } as Import)
          ),
          'call_metadata_prefix'
        )
          .map((group) => {
            group.values.sort((a, b) => a.hour_received.getTime() - b.hour_received.getTime());
            return group;
          })
          .sort((a, b) => a.key.localeCompare(b.key));
      }),
      takeUntil(this.destroy$),
      shareReplay(1)
    );

  constructor(
    public readonly userSettings: UserSettingsService,
    public readonly localeService: LocaleService,
    private readonly filterSystem: AdminFilterSystemService,
    private readonly cd: ChangeDetectorRef
  ) {
    timer(0, 1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => cd.markForCheck());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public enter(event: HoverState): void {
    clearTimeout(this.tooltipTimeout);

    this.activeDate = event.date;
    this.activeImport = event.item;
    this.overlayOrigin = new CdkOverlayOrigin(event.element);
    this.cd.markForCheck();
  }

  public out(): void {
    this.tooltipTimeout = setTimeout(() => {
      this.activeDate = undefined;
      this.activeImport = undefined;
      this.overlayOrigin = undefined;
      this.cd.markForCheck();
    }, 400);
  }

  public tooltipEnter(): void {
    clearTimeout(this.tooltipTimeout);
  }

  public tooltipLeave(): void {
    this.out();
  }
}
