import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import { Observable, Subject } from 'rxjs';
import { switchMap, switchMapTo, take, takeUntil, tap } from 'rxjs/operators';
import { UserSettingsService } from 'src/app/services/user-settings.service';

@Component({
  selector: 'app-preferences',
  templateUrl: './preferences.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreferencesComponent implements OnInit, OnDestroy {
  faSpinner = faSpinner;

  private destroy$ = new Subject<void>();

  public form = new FormGroup({
    show_seconds: new FormControl(false),
    navbar_collapsed: new FormControl(false),
  });

  public loading = true;

  constructor(
    public readonly settings: UserSettingsService,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.settings
      .loadUserSettings()
      .pipe(
        take(1),
        tap((settings) => {
          this.form.patchValue(settings, { emitEvent: false });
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
        this.form.setValue({ show_seconds: false, navbar_collapsed: false }, { emitEvent: false });
      })
    );
  }
}
