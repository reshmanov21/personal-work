import { Component, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import { isValid, parseISO, formatISO, format } from 'date-fns';

import { FiltersService } from 'src/app/services/filters.service';

import { loadingTap } from 'src/app/map-with-loading';

import { Subject, ReplaySubject } from 'rxjs';
import { map, filter, tap, debounceTime, takeUntil } from 'rxjs/operators';
import { DateFnsConfigurationService } from 'ngx-date-fns';

import { english } from 'flatpickr/dist/l10n/default';
import flatpickr from 'flatpickr';
import { DateFilter, FilterComponentSpec } from 'src/app/models/filters';
import { FilterComponent } from '../filter/filter.component';

enum ActiveRange {
  dateRange = 'dateRange',
  fiscalRange = 'fiscalRange',
  timeAgo = 'timeAgo',
  commonTerms = 'commonTerms',
}

@Component({
  selector: 'app-date-filter',
  templateUrl: './date-filter.component.html',
  styleUrls: ['./date-filter.component.scss'],
})
export class DateFilterComponent implements FilterComponentSpec<DateFilter>, OnDestroy {
  faCalendar = faCalendar;
  activeRange = ActiveRange;

  private _picker: flatpickr.Instance;
  private readonly destroy$ = new Subject<void>();

  public readonly absoluteScales = ['FY', 'Q1', 'Q2', 'Q3', 'Q4'];
  public readonly years = ['2020', '2019', '2018'];
  public readonly relativeNumericScales = ['days', 'weeks', 'months', 'quarters', 'years'];
  public readonly commonTermsRanges = [
    'Today',
    'Yesterday',
    'This Week',
    'Last Week',
    'This Month',
    'Last Month',
    'This Year',
    'Last Year',
    'This Quarter',
    'Last Quarter',
    'This Financial Year',
    'Last Financial Year',
  ];

  public datePickerContainer: HTMLElement[];
  public dateDisplay = new ReplaySubject<string[]>();

  public dates: FormGroup;
  public fiscalRange: FormGroup;
  public relativeNumericRange: FormGroup;

  public activeUserRange: ActiveRange = ActiveRange.dateRange;

  @ViewChild('datePicker')
  private datePicker: ElementRef<HTMLElement>;

  @ViewChild('rangePickerContainer')
  private rangePickerContainer: ElementRef;

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  public filter: DateFilter;

  constructor(
    public filtersService: FiltersService,
    private dateFnsConfig: DateFnsConfigurationService,
    fb: FormBuilder
  ) {
    this.filter = filtersService.dateFilter;

    this.dates = fb.group({
      from: [this.formatAsHtmlISODate(this.filter.from), [Validators.required]],
      to: [this.formatAsHtmlISODate(this.filter.to), [Validators.required]],
    });

    this.fiscalRange = fb.group({
      scale: ['', Validators.required],
      year: [this.years[0], Validators.required],
    });

    this.relativeNumericRange = fb.group({
      amount: ['', Validators.required],
      scale: [this.relativeNumericScales[0], Validators.required],
    });

    this.dates.valueChanges
      .pipe(
        tap(() => {
          this.updateDisplay();
        }),
        debounceTime(500),
        map((dates) => ({
          from: this.parseISODateString(dates.from),
          to: this.parseISODateString(dates.to),
        })),
        filter((dates) => isValid(dates.from) && isValid(dates.to)),
        takeUntil(this.destroy$)
      )
      .subscribe((dates) => {
        this.activeUserRange = ActiveRange.dateRange;

        this.resetFiscalRange();
        this.resetNumericRange();

        this.filter.from = dates.from;
        this.filter.to = dates.to;
        this.filter.dateRange = null;
        filtersService.markChanged();
        filtersService.updateFilters();
      });

    this.fiscalRange.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((fiscalRange) => {
      this.activeUserRange = ActiveRange.fiscalRange;

      this.resetNumericRange();

      this.filter.dateRange =
        `FY${fiscalRange.year}` + (fiscalRange.scale === 'FY' ? '' : ' ' + fiscalRange.scale);

      filtersService.markChanged();
      filtersService.updateFilters();
    });

    this.relativeNumericRange.valueChanges
      .pipe(
        filter((numericRange) => +numericRange.amount > 0 && !!numericRange.scale),
        takeUntil(this.destroy$)
      )
      .subscribe((numericRange) => {
        this.activeUserRange = ActiveRange.timeAgo;

        this.resetFiscalRange();

        this.filter.dateRange = `Last ${numericRange.amount} ${numericRange.scale}`;
        filtersService.markChanged();
        filtersService.updateFilters();
      });

    filtersService.filterChanges$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      if (this.filter.dateRange) {
        if (this.filter.dateRange.startsWith('FY')) {
          this.activeUserRange = ActiveRange.fiscalRange;

          const quarter = /Q(\d)$/.exec(this.filter.dateRange);
          const year = /^FY(\d+)/.exec(this.filter.dateRange);

          this.fiscalRange.setValue(
            {
              scale: quarter?.length > 0 ? quarter[0] : 'FY',
              year: year[1],
            },
            { emitEvent: false }
          );
        } else if (/^Last \d+/.test(this.filter.dateRange)) {
          this.activeUserRange = ActiveRange.timeAgo;

          const amount = /\d+/.exec(this.filter.dateRange);
          const scale = /\w+$/.exec(this.filter.dateRange);

          this.relativeNumericRange.setValue(
            {
              amount: amount[0],
              scale: scale[0],
            },
            { emitEvent: false }
          );
        } else {
          this.activeUserRange = ActiveRange.commonTerms;
        }
      } else {
        this.activeUserRange = ActiveRange.dateRange;
      }

      const dates = {
        from: this.formatAsHtmlISODate(this.filter.from),
        to: this.formatAsHtmlISODate(this.filter.to),
      };

      this.dates.setValue(dates, { emitEvent: false });

      this.updateDisplay();
    });

    filtersService.summary$
      .pipe(
        loadingTap(() => {}),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public setRange(span: string): void {
    this.activeUserRange = ActiveRange.commonTerms;

    this.resetFiscalRange();
    this.resetNumericRange();

    this.filter.dateRange = span;
    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }

  public renderPicker(isActive: boolean): void {
    if (!this._picker && isActive) {
      this._picker = flatpickr(this.datePicker.nativeElement, {
        appendTo: this.rangePickerContainer.nativeElement,
        positionElement: this.datePicker.nativeElement,
        mode: 'range',
        weekNumbers: true,
        defaultDate: [this.dates.value.from, this.dates.value.to],
        locale: Object.assign(english, {
          firstDayOfWeek: this.dateFnsConfig.locale().options.weekStartsOn,
        } as flatpickr.Locale),
        onOpen: (_dates, _currentDateString, instance) => {
          this.datePickerContainer = [instance.calendarContainer];
        },
        onClose: () => {
          this.datePickerContainer = undefined;
        },
        onChange: (selectedDates) => {
          if (selectedDates[1]) {
            this.dates.setValue({
              from: formatISO(selectedDates[0], { representation: 'date' }),
              to: formatISO(selectedDates[1], { representation: 'date' }),
            });
          }
        },
      });
    } else if (this._picker) {
      this.datePickerContainer = undefined;
      this._picker.destroy();
      this._picker = undefined;
    }
  }

  private updateDisplay(): void {
    const from = this.formatAsLocale(this.parseISODateString(this.dates.value.from));
    const to = this.formatAsLocale(this.parseISODateString(this.dates.value.to));

    if (!!this.filter.dateRange) {
      this.dateDisplay.next([
        `<span class="text-xs text-gray-600">from ${from}</span>
        <span class="text-xs text-gray-600">to ${to}</span>`,
        `<span class="text-xs text-indigo-500">${this.filter.dateRange}</span>`,
      ]);
    } else {
      this.dateDisplay.next([
        `<span class="text-xs text-indigo-500">from</span> ${from}`,
        `<span class="text-xs text-indigo-500">to</span> ${to}`,
      ]);
    }
  }

  private formatAsHtmlISODate(date: Date): string {
    return formatISO(date, { representation: 'date' });
  }

  private formatAsLocale(date: Date): string {
    return format(date, 'P', { locale: this.dateFnsConfig.locale() });
  }

  private parseISODateString(date: string): Date {
    return parseISO(date);
  }

  private resetNumericRange(): void {
    this.relativeNumericRange.reset(
      {
        amount: '',
        scale: this.relativeNumericScales[0],
      },
      { emitEvent: false }
    );
  }

  private resetFiscalRange(): void {
    this.fiscalRange.reset(
      {
        scale: '',
        year: '2020',
      },
      { emitEvent: false }
    );
  }
}
