import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

import { faCalendar } from '@fortawesome/free-solid-svg-icons';

import {
  parse,
  format,
  isValid,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  startOfDay,
  startOfWeek,
  startOfMonth,
  startOfYear,
  endOfDay,
  endOfWeek,
  endOfMonth,
  endOfYear,
  Locale,
  parseISO,
} from 'date-fns';

import { DateFnsConfigurationService } from 'ngx-date-fns';

import flatpickr from 'flatpickr';
import { english } from 'flatpickr/dist/l10n/default';
import {
  FormGroup,
  FormBuilder,
  Validators,
  ValidationErrors,
  ValidatorFn,
  FormControl,
} from '@angular/forms';
import { map, filter, tap, debounceTime, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { loadingTap } from 'src/app/map-with-loading';

function validateDate(formatString: string, locale: Locale): ValidatorFn {
  return (control: FormControl): ValidationErrors | null => {
    return isValid(parse(control.value, formatString, new Date(), { locale }))
      ? null
      : {
          validateDate: {
            value: control.value,
          },
        };
  };
}

@Component({
  selector: 'app-date-filter',
  template: `
    <app-filter
      class="mr-4"
      heading="Date"
      [selectedValues]="dateDisplay"
      [clickIgnoreContainers]="datePickerContainer"
      (openedStream)="renderPicker(true)"
      (closedStream)="renderPicker(false)"
    >
      <div class="flex">
        <div>
          <div class="flex items-center mb-4">
            <p class="mr-2 uppercase tracking-wide text-gray-700 text-xs font-bold">
              Date Range Picker
            </p>
            <button
              class="px-2 text-indigo-500"
              #datePicker
              (click)="openPicker($event, datePicker)"
            >
              <fa-icon [icon]="faCalendar"></fa-icon>
            </button>
            <!-- <input hidden #datePicker /> -->
          </div>
          <form class="flex flex-wrap -mx-3" [formGroup]="dates">
            <div class="w-full md:w-1/2 px-3 mb-4 md:mb-0 input-with-label">
              <label for="fromDateInput">
                From
              </label>
              <input
                id="fromDateInput"
                type="text"
                placeholder="From"
                formControlName="from"
                [ngClass]="{
                  'border border-red-500':
                    dates.controls.from.errors &&
                    (dates.controls.from.dirty || dates.controls.from.touched)
                }"
              />
              <div
                class="flex flex-col"
                *ngIf="
                  dates.controls.from.errors &&
                  (dates.controls.from.dirty || dates.controls.from.touched)
                "
              >
                <small *ngIf="dates.controls.from.errors.required" class="text-red-500">
                  This field is required
                </small>
                <small *ngIf="dates.controls.from.errors.validateDate" class="text-red-500">
                  Invalid date (format {{ localeFormat }})
                </small>
              </div>
            </div>
            <div class="w-full md:w-1/2 px-3 input-with-label">
              <label for="toDateInput">
                To
              </label>
              <input
                id="toDateInput"
                type="text"
                placeholder="To"
                formControlName="to"
                [ngClass]="{
                  'border border-red-500':
                    dates.controls.to.errors &&
                    (dates.controls.to.dirty || dates.controls.to.touched)
                }"
              />
              <div
                class="flex flex-col"
                *ngIf="
                  dates.controls.to.errors && (dates.controls.to.dirty || dates.controls.to.touched)
                "
              >
                <small *ngIf="dates.controls.to.errors.required" class="text-red-500">
                  This field is required
                </small>
                <small *ngIf="dates.controls.to.errors.validateDate" class="text-red-500">
                  Invalid date (format {{ localeFormat }})
                </small>
              </div>
            </div>
          </form>
        </div>
        <div class="ml-4 min-w-64">
          <p class="text-sm text-gray-500 mb-2">Commonly used</p>
          <div class="grid grid-cols-2 col-gap-4 row-gap-1">
            <a tabindex="0" (click)="setRange('day')">Today</a>
            <a tabindex="0" (click)="setRange('day', -1)">Yesterday</a>
            <a tabindex="0" (click)="setRange('week')">This Week</a>
            <a tabindex="0" (click)="setRange('week', -1)">Last Week</a>
            <a tabindex="0" (click)="setRange('month')">This Month</a>
            <a tabindex="0" (click)="setRange('month', -1)">Last Month</a>
            <a tabindex="0" (click)="setRange('year')">This Year</a>
            <a tabindex="0" (click)="setRange('year', -1)">Last Year</a>
          </div>
          <div class="mt-4">
            <a tabindex="0" (click)="setRange('everything')">Everything</a>
          </div>
        </div>
      </div>
    </app-filter>
  `,
  styles: [],
})
export class DateFilterComponent implements OnDestroy {
  faCalendar = faCalendar;

  private firstDate = startOfYear(new Date('1900-01-01'));
  private lastDate = endOfYear(new Date());
  private _picker: flatpickr.Instance;
  private destroy$ = new Subject<void>();

  @ViewChild('datePicker')
  private datePicker: ElementRef<HTMLElement>;

  public datePickerContainer: HTMLElement[];
  public dateDisplay = [];
  public dates: FormGroup;
  public localeFormat: string;

  constructor(
    private dateFnsConfig: DateFnsConfigurationService,
    fb: FormBuilder,
    filtersService: FiltersService
  ) {
    this.localeFormat = dateFnsConfig.locale().formatLong.date({ width: 'short' });

    this.dates = fb.group({
      from: ['', [Validators.required, validateDate('P', dateFnsConfig.locale())]],
      to: ['', [Validators.required, validateDate('P', dateFnsConfig.locale())]],
    });

    this.dates.valueChanges
      .pipe(
        tap((dates) => {
          this.updateDisplay(dates);
        }),
        debounceTime(500),
        map((dates) => ({ from: this.parse(dates.from), to: this.parse(dates.to) })),
        filter((dates) => isValid(dates.from) && isValid(dates.to)),
        takeUntil(this.destroy$)
      )
      .subscribe((dates) => {
        this._picker?.setDate([dates.from, dates.to]);
        filtersService.from = dates.from;
        filtersService.to = dates.to;
        filtersService.updateFilters();
      });

    this.dates.setValue({
      from: this.format(filtersService.from),
      to: this.format(filtersService.to),
    });

    filtersService
      .getFilterChanges()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this._picker?.setDate([filtersService.from, filtersService.to]);

        const dates = {
          from: this.format(filtersService.from),
          to: this.format(filtersService.to),
        };

        console.log('new dates coming up ', dates);

        this.updateDisplay(dates);
        this.dates.setValue(dates, { emitEvent: false });
      });

    filtersService.summary$
      .pipe(
        loadingTap((summary) => {
          this.firstDate = parseISO(summary.first_date);
          this.lastDate = parseISO(summary.last_date);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public renderPicker(isActive: boolean): void {
    if (!this._picker && isActive) {
      this._picker = flatpickr(this.datePicker.nativeElement, {
        mode: 'range',
        weekNumbers: true,
        dateFormat: this.litePickerFormat(),
        defaultDate: [this.parse(this.dates.value.from), this.parse(this.dates.value.to)],
        locale: Object.assign(english, {
          firstDayOfWeek: this.dateFnsConfig.locale().options.weekStartsOn,
        } as flatpickr.Locale),
        onOpen: (_, __, instance) => {
          this.datePickerContainer = [instance.calendarContainer];
        },
        onClose: () => {
          this.datePickerContainer = undefined;
        },
        onChange: (selectedDates) => {
          if (selectedDates[1]) {
            this.dates.setValue({
              from: this.format(selectedDates[0]),
              to: this.format(selectedDates[1]),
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

  public openPicker($event: FocusEvent | MouseEvent, el: HTMLElement): void {
    this._picker.open($event, el);
  }

  public setRange(span: 'day' | 'week' | 'month' | 'year' | 'everything', modifier = 0): void {
    let dates: { from: Date; to: Date };

    switch (span) {
      case 'day':
        dates = {
          from: addDays(startOfDay(new Date()), modifier),
          to: addDays(endOfDay(new Date()), modifier),
        };
        break;

      case 'week':
        dates = {
          from: addWeeks(startOfWeek(new Date()), modifier),
          to: addWeeks(endOfWeek(new Date()), modifier),
        };
        break;

      case 'month':
        dates = {
          from: addMonths(startOfMonth(new Date()), modifier),
          to: addMonths(endOfMonth(new Date()), modifier),
        };
        break;

      case 'year':
        dates = {
          from: addYears(startOfYear(new Date()), modifier),
          to: addYears(endOfYear(new Date()), modifier),
        };
        break;

      case 'everything':
        dates = {
          from: this.firstDate,
          to: this.lastDate,
        };
        console.log(dates);

        break;

      default:
        break;
    }

    this.dates.setValue({ from: this.format(dates.from), to: this.format(dates.to) });
  }

  private updateDisplay(dates: { from: string; to: string }): void {
    this.dateDisplay = [
      `<span class="text-xs text-indigo-500 rounded-sm">from</span> ${dates.from}`,
      `<span class="text-xs text-indigo-500 rounded-sm">to</span> ${dates.to}`,
    ];
  }

  private format(date: Date): string {
    return format(date, 'P', { locale: this.dateFnsConfig.locale() });
  }

  private parse(date: string): Date {
    return parse(date, 'P', new Date(), { locale: this.dateFnsConfig.locale() });
  }

  private litePickerFormat(): string {
    return (
      (this.dateFnsConfig.locale().formatLong.date({ width: 'short' }) as string)
        .replace('yyyy', 'Y')
        .replace('yy', 'y')
        .replace('MM', 'm')
        .replace('M', 'n')
        // because the library requires d for ## day and j for #
        // it's a stupid system but it works™
        .replace(/d/g, 'j')
        .replace('jj', 'd')
    );
  }
}
