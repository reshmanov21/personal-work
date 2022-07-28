import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { Observable, Subject, zip } from 'rxjs';
import { map, startWith, switchMap, switchMapTo, take, takeUntil, tap } from 'rxjs/operators';
import { TimeZone, UserSettingsService } from 'src/app/services/user-settings.service';

import Fuse from 'fuse.js';

export interface TimeZoneGroup {
  group_name: string;
  timezones: TimeZone[];
}

@Component({
  selector: 'app-preferences',
  templateUrl: './preferences.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesComponent implements OnInit, OnDestroy {
  faSpinner = faSpinner;

  private destroy$ = new Subject<void>();

  public readonly userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  public get userTimeZoneOffset(): string {
    return this.settings.settingLists?.timezone.find((x) => x.tz_name === this.userTimeZone)
      ?.utc_offset;
  }

  public timezoneControl = new FormControl(this.userTimeZone);

  public form = new FormGroup({
    show_seconds: new FormControl(false),
    navbar_collapsed: new FormControl(false),
    timezone: new FormControl(),
  });

  public matchingTimeZones: Observable<TimeZoneGroup[]>;

  public initialised = false;
  public loading = true;

  constructor(
    public readonly settings: UserSettingsService,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    zip(this.settings.loadSettingsLists(), this.settings.loadUserSettings())
      .pipe(
        take(1),
        tap(([lists, settings]) => {
          this.matchingTimeZones = this.timezoneControl.valueChanges.pipe(
            startWith(''),
            map((filterValue) => {
              if (!filterValue) {
                return [
                  {
                    group_name: 'Recommended Time Zone',
                    timezones: [
                      {
                        tz_name: this.userTimeZone,
                        utc_offset: this.userTimeZoneOffset,
                      } as TimeZone,
                    ],
                  },
                  {
                    group_name: 'All Time Zones',
                    timezones: lists.timezone.sort((a, b) => a.tz_name.localeCompare(b.tz_name)),
                  },
                ];
              }

              return [
                {
                  group_name: 'Matched Time Zones',
                  timezones: new Fuse(lists.timezone, {
                    threshold: 0.2,
                    keys: ['tz_name', 'utc_offset'],
                  })
                    .search(filterValue)
                    .map((x) => x.item),
                },
              ];
            })
          );

          this.form.patchValue(settings, { emitEvent: false });
          this.timezoneControl.patchValue(settings.timezone);
          this.initialised = true;
          this.loading = false;
          this.cd.markForCheck();
        }),
        switchMapTo(this.form.valueChanges),
        tap(() => {
          this.loading = true;
          this.cd.markForCheck();
        }),
        switchMap((settings) => this.settings.saveUserSettings(settings)),
        tap(() => {
          this.loading = false;
          this.cd.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();

    this.settings.settingsChanged$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.form.patchValue(this.settings.settings.default, { emitEvent: false });
      this.timezoneControl.patchValue(this.settings.settings.default.timezone, {
        emitEvent: false,
      });
      this.cd.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public reset(): Observable<unknown> {
    this.loading = true;
    return this.settings.resetUserSettings().pipe(
      tap(() => {
        this.loading = false;
        this.form.setValue(
          { show_seconds: false, navbar_collapsed: false, timezone: this.userTimeZone },
          { emitEvent: false }
        );
        this.timezoneControl.patchValue(this.userTimeZone, {
          emitEvent: false,
        });
      })
    );
  }

  public setTimeZone(): void {
    const matched = this.settings.settingLists?.timezone.find(
      (x) => x.tz_name === this.timezoneControl.value
    );

    if (matched) {
      if (matched.tz_name !== this.settings.settings.default.timezone) {
        this.form.patchValue({ timezone: matched.tz_name });
      }
    } else {
      this.form.patchValue({ timezone: this.userTimeZone });
    }
  }
}
