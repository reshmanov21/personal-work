import {
  Component,
  Input,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  OnInit,
  Inject,
} from '@angular/core';
import { FilterComponent } from '../filter/filter.component';
import { takeUntil } from 'rxjs/operators';
import { FormGroup, FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { FilterComponentSpec, RangeFilter } from 'src/app/models/filters';
import { FilterSystem } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-range-filter',
  template: `
    <app-filter [filter]="filter">
      <div selectedValues>
        <ng-container *ngIf="filter.min; else any">
          {{ filter.measurementTransform ? filter.measurementTransform(filter.min) : filter.min
          }}{{ filter.symbol }}
        </ng-container>
        <fa-icon class="text-indigo-500" [fixedWidth]="true" [icon]="faArrowRight"></fa-icon>
        <ng-container *ngIf="filter.max; else any">
          {{ filter.measurementTransform ? filter.measurementTransform(filter.max) : filter.max
          }}{{ filter.symbol }}
        </ng-container>
        <ng-template #any>any</ng-template>
      </div>
      <div class="flex items-center justify-between mb-2">
        <div *ngIf="filter.measurement" class="text-sm">
          {{ filter.dictionary.data_field_alias }}
          <ng-container *ngIf="filter.measurement">
            in <span class="text-indigo-500">{{ filter.measurement }}</span>
          </ng-container>
        </div>
        <div></div>
        <button class="text-blue-500" (click)="reset()">Reset</button>
      </div>
      <form class="flex flex-wrap" [formGroup]="rangeForm" (ngSubmit)="formSubmit()">
        <div class="w-full md:w-1/2 mb-4 md:mb-0 md:pr-3 input-with-label">
          <label for="fromRangeInput">From</label>
          <input formControlName="from" id="fromRangeInput" [attr.type]="dataInfo.type" [attr.step]="dataInfo.step" placeholder="From" class="border-gray-300 rounded"/>
        </div>
        <div class="w-full md:w-1/2 input-with-label">
          <label for="toRangeInput">To</label>
          <input formControlName="to" id="toRangeInput" [attr.type]="dataInfo.type" [attr.step]="dataInfo.step" placeholder="To" class="border-gray-300 rounded"/>
        </div>
        <button class="hidden" type="submit"></button>
      </form>
    </app-filter>
  `,
})
export class RangeFilterComponent<Names extends string>
  implements FilterComponentSpec<Names, RangeFilter<Names>>, OnInit, AfterViewInit, OnDestroy {
  faArrowRight = faArrowRight;

  private readonly destroy$ = new Subject<void>();

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: RangeFilter<Names>;

  public rangeForm = new FormGroup({
    from: new FormControl(''),
    to: new FormControl(''),
  });

  public dataInfo = {
    type: 'text',
    step: null
  };

  constructor(@Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem<Names>) { }

  ngOnInit(): void {

    // console.log("+-+-+-+- | "+this.filter.dictionary.data_field+" | Data_Format:" + this.filter.dictionary.data_format)
    switch (this.filter.dictionary.data_format) {
      case 'integer':
      case 'bigint':
        this.dataInfo.type = 'number';
        this.dataInfo.step = '1';
        break;
      case 'numeric':
      case 'double precision':
        this.dataInfo.type = 'number';
        this.dataInfo.step = 'any';
        break;
      case 'time':
      case 'time without time zone':
        this.dataInfo.type = 'time';
        break;
      case 'date':
        this.dataInfo.type = 'date';
        break;
      case 'timestamp':
      case 'timestamp without time zone':
        this.dataInfo.type = 'datetime-local';
        break;
      default:
        this.dataInfo.type = 'text';
    }
    // console.log("+-+-+-+- | "+this.filter.dictionary.data_field+" | Data_Format:" + JSON.stringify(this.dataInfo))

    this.filterSystem.filtersUpdated$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.rangeForm.setValue(
        {
          from: this.filter.min === undefined ? '' : this.filter.min,
          to: this.filter.max === undefined ? '' : this.filter.max,
        },
        { emitEvent: false }
      );
    });

    this.rangeForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this.filter.min = value.from === '' ? undefined : value.from;
      this.filter.max = value.to === '' ? undefined : value.to;
      // console.log("Form:"+value.from+"<->"+value.to+"    "+typeof value.from+"<->"+typeof value.to)
      this.filterSystem.markChanged();
    });
  }

  ngAfterViewInit(): void {
    // if the values aren't set then open the popup
    // because it won't open automatically as we aren't
    // setting the filters array on app-filter
    if (this.filter.min === undefined && this.filter.max === undefined) {
      this.filterComponent.openPopup();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public formSubmit(): void {
    this.filterSystem.markChanged();
    this.filterSystem.updateFilters();
  }

  public reset(): void {
    this.filter.reset();
    this.rangeForm.reset(
      {
        from: null,
        to: null,
      },
      { emitEvent: false }
    );

    this.filterSystem.updateFilters();
  }
}
