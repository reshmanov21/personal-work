import { Component, OnDestroy, ViewChild, ElementRef, Input, OnInit, Inject } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

import { faArrowRight, faCalendar } from '@fortawesome/free-solid-svg-icons';

import { Subject, ReplaySubject } from 'rxjs';
import { map, filter, debounceTime, takeUntil } from 'rxjs/operators';

import { english } from 'flatpickr/dist/l10n/default';
import flatpickr from 'flatpickr';
import { LocaleService } from 'src/app/services/locale.service';
import { DateFilter, FilterComponentSpec } from 'src/app/models/filters';
import { FilterComponent } from '../filter/filter.component';
import { FilterSystem } from 'src/app/models/filters-system';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { merge } from 'lodash';
import { toISODateString } from 'src/app/models/utils';

enum ActiveRange {
  dateRange = 'dateRange',
  fiscalRange = 'fiscalRange',
  timeAgo = 'timeAgo',
  commonTerms = 'commonTerms',
}

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-date-filter',
  templateUrl: './date-filter.component.html',
  styleUrls: ['./date-filter.component.scss'],
})
export class DateFilterComponent<Names extends string>
  implements FilterComponentSpec<Names, DateFilter<Names>>, OnInit, OnDestroy {
  faCalendar = faCalendar;
  faArrowRight = faArrowRight;

  activeRange = ActiveRange;

  private _picker: flatpickr.Instance;
  private readonly destroy$ = new Subject<void>();

  public absoluteScales = ['FY', 'Q1', 'Q2', 'Q3', 'Q4'].map((x)=>{return {period:x,visible:true}});;
  public years = [];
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

  @Input()
  public filter: DateFilter<Names>;

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem<Names>,
    private readonly localeService: LocaleService,
    private readonly fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.dates = this.fb.group({
      from: [this.filter.from, [Validators.required]],
      to: [this.filter.to, [Validators.required]],
    });

    if (this.filter.supportsDateRange) {
      this.years = Array.from(new Set(this.filter.incomingDateRange.map((s) => {
        let matches = s.match(/FY(?<year>\d{4})/);
        return matches ? matches.groups.year : null
      }).filter(y => y)))
      if (!this.years.length) {
        console.warn('No years provided as part of the date_range list')
        const year = new Date().getFullYear();
        this.years = [
          (year - 1).toString(),
          (year).toString(),
          (year + 1).toString()]
      }
      this.years.sort((a, b) => { return (parseInt(b) - parseInt(a)) });


      this.absoluteScales = this.absoluteScales.map((s) => {
        s.visible = s.period == 'FY' ? true : this.filter.incomingDateRange.findIndex(p => p == 'FY' + this.years[0] + ' ' + s.period) > -1;
        return s
      })
    }

    this.fiscalRange = this.fb.group({
      scale: ['', Validators.required],
      year: [this.years[0], Validators.required],
    });

    this.relativeNumericRange = this.fb.group({
      amount: ['', Validators.required],
      scale: [this.relativeNumericScales[0], Validators.required],
    });

    this.dates.valueChanges
      .pipe(
        debounceTime(500),
        map((dates) => ({
          from: new Date(dates.from),
          to: new Date(dates.to),
        })),
        filter((dates) => !isNaN(dates.from as any) && !isNaN(dates.to as any)),
        takeUntil(this.destroy$)
      )
      .subscribe((dates) => {
        this.activeUserRange = ActiveRange.dateRange;

        this.resetFiscalRange();
        this.resetNumericRange();

        this.filter.from = dates.from;
        this.filter.to = dates.to;
        this.filter.from = new Date(dates.from.getUTCFullYear(), dates.from.getUTCMonth(), dates.from.getUTCDate());
        this.filter.to = new Date(dates.to.getUTCFullYear(), dates.to.getUTCMonth(), dates.to.getUTCDate());
        // dates.from = this.filter.from;
        // dates.to = this.filter.to;

        this.filter.dateRange = null;
        this.filterSystem.markChanged();
        this.filterSystem.updateFilters();
      });

    this.fiscalRange.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((fiscalRange) => {
      this.activeUserRange = ActiveRange.fiscalRange;

      this.resetNumericRange();
      this.resetDateRange()
      this.absoluteScales = this.absoluteScales.map((s) => {
        s.visible = s.period == 'FY'
          ? true
          : this.filter.incomingDateRange.findIndex(p => p == 'FY' + fiscalRange.year + ' ' + s.period) > -1;
        return s
      })

      if (this.absoluteScales.find(p => p.period == fiscalRange.scale).visible) {
        this.filter.dateRange = `FY${fiscalRange.year}` + (fiscalRange.scale === 'FY' ? '' : ' ' + fiscalRange.scale);
        // this.filter.from = null;
        // this.filter.to = null;

        this.filterSystem.markChanged();
        this.filterSystem.updateFilters();
      }
      else {
        this.fiscalRange.controls.scale.setValue(this.absoluteScales[0].period)
      }
    });

    this.relativeNumericRange.valueChanges
      .pipe(
        filter((numericRange) => +numericRange.amount > 0 && !!numericRange.scale),
        debounceTime(500),
        takeUntil(this.destroy$)
      )
      .subscribe((numericRange) => {
        this.activeUserRange = ActiveRange.timeAgo;

        this.resetFiscalRange();
        this.resetDateRange()

        this.filter.dateRange = `Last ${numericRange.amount} ${numericRange.scale}`;
        this.filterSystem.markChanged();
        this.filterSystem.updateFilters();
      });

    this.filterSystem.filtersUpdated$.pipe(takeUntil(this.destroy$)).subscribe(() => {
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
        from: toISODateString(this.filter.from),
        to: toISODateString(this.filter.to),
      };

      this.dates.setValue(dates, { emitEvent: false });
    });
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
    this.filterSystem.markChanged();
    this.filterSystem.updateFilters();
  }

  public renderPicker(isActive: boolean): void {
    if (!this._picker && isActive) {
      this._picker = flatpickr(this.datePicker.nativeElement, {
        appendTo: this.rangePickerContainer.nativeElement,
        positionElement: this.datePicker.nativeElement,
        mode: 'range',
        weekNumbers: true,
        defaultDate: [this.dates.value.from, this.dates.value.to],
        locale: merge(english, {
          firstDayOfWeek: this.localeService.weekStartsOn,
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
              from: toISODateString(selectedDates[0]),
              to: toISODateString(selectedDates[1]),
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
  private resetDateRange(): void {
    this.dates.reset(
      {
        from: '',
        to: '',
      },
      { emitEvent: false }
    );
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
        year: this.years[0],
      },
      { emitEvent: false }
    );
  }
}
