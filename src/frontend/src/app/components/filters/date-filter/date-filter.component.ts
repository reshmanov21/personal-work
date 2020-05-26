import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

import { faCalendar } from '@fortawesome/free-solid-svg-icons';

import * as moment from 'moment';
import flatpickr from 'flatpickr';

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
          <div class="flex flex-wrap -mx-3">
            <div class="w-full md:w-1/2 px-3 mb-4 md:mb-0 input-with-label">
              <label for="fromDateInput">
                From
              </label>
              <input
                id="fromDateInput"
                type="text"
                placeholder="From"
                [(ngModel)]="fromDate"
                [ngModelOptions]="{ updateOn: 'blur' }"
              />
            </div>
            <div class="w-full md:w-1/2 px-3 input-with-label">
              <label for="toDateInput">
                To
              </label>
              <input
                id="toDateInput"
                type="text"
                placeholder="To"
                [(ngModel)]="toDate"
                [ngModelOptions]="{ updateOn: 'blur' }"
              />
            </div>
          </div>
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
        </div>
      </div>
    </app-filter>
  `,
  styles: [],
})
export class DateFilterComponent {
  faCalendar = faCalendar;

  private _picker: flatpickr.Instance;

  @ViewChild('datePicker')
  private datePicker: ElementRef<HTMLElement>;

  public datePickerContainer: HTMLElement[];

  public get fromDate(): string {
    return this.filtersService.from.format('L');
  }

  public set fromDate(v: string) {
    this.filtersService.from = moment(v, moment.localeData().longDateFormat('L'));
    this.updatePickerRange();
  }

  public get toDate(): string {
    return this.filtersService.to.format('L');
  }

  public set toDate(v: string) {
    this.filtersService.to = moment(v, moment.localeData().longDateFormat('L'));
    this.updatePickerRange();
  }

  public get dateDisplay(): string[] {
    return [
      `<span class="text-xs text-indigo-500 rounded-sm">from</span> ${this.filtersService.from.format(
        'L'
      )}`,
      `<span class="text-xs text-indigo-500 rounded-sm">to</span> ${this.filtersService.to.format(
        'L'
      )}`,
    ];
  }

  constructor(private filtersService: FiltersService) {}

  public renderPicker(isActive: boolean): void {
    if (!this._picker && isActive) {
      this._picker = flatpickr(this.datePicker.nativeElement, {
        mode: 'range',
        weekNumbers: true,
        dateFormat: this.litePickerFormat(),
        defaultDate: [this.filtersService.from.toDate(), this.filtersService.to.toDate()],
        locale: {
          firstDayOfWeek: moment().localeData().firstDayOfWeek(),
        } as any,
        onOpen: (_, __, instance) => {
          this.datePickerContainer = [instance.calendarContainer];
        },
        onClose: () => {
          this.datePickerContainer = undefined;
        },
        onChange: (selectedDates) => {
          this.filtersService.from = moment(selectedDates[0]);
          this.filtersService.to = moment(selectedDates[1]);
          this.filtersService.refreshFilters();
        },
      });
    } else if (this._picker) {
      this.datePickerContainer = undefined;
      this._picker.destroy();
      this._picker = undefined;
    }
  }

  public openPicker($event: FocusEvent | MouseEvent, el: HTMLElement) {
    this._picker.open($event, el);
  }

  public setRange(span: moment.unitOfTime.Diff, modifier?: number): void {
    let from = moment().startOf(span);
    let to = moment().endOf(span);

    if (modifier) {
      from = from.add(modifier, span);
      to = to.add(modifier, span);
    }

    this.filtersService.from = from;
    this.filtersService.to = to;
    this.updatePickerRange();
  }

  private updatePickerRange() {
    this._picker.setDate([this.filtersService.from.toDate(), this.filtersService.to.toDate()]);
    this.filtersService.refreshFilters();
  }

  private litePickerFormat() {
    return moment
      .localeData()
      .longDateFormat('L')
      .replace('YYYY', 'Y')
      .replace('YY', 'y')
      .replace('MM', 'm')
      .replace('M', 'n')
      .replace('DD', 'd')
      .replace('D', 'j');
  }
}
