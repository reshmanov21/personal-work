import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import { DurationToTimePipe } from 'src/app/pipes/duration-to-time.pipe';
import { unitOfTime } from 'moment';
import { FilterComponent } from '../filter/filter.component';

@Component({
  selector: 'app-range-filter',
  templateUrl: './range-filter.component.html',
})
export class RangeFilterComponent implements AfterViewInit, OnDestroy {
  private _from: number | undefined;
  private _to: number | undefined;
  private timePipe = new DurationToTimePipe();

  @ViewChild(FilterComponent)
  private filter: FilterComponent;

  @Input()
  public heading: string;

  @Input()
  public timescale: unitOfTime.DurationConstructor;

  public get from(): number | undefined {
    return this._from;
  }

  @Input()
  public set from(v: number) {
    if (v !== this._from) {
      this._from = v;
      this.fromChange.emit(v);
      this.valueChanged.emit();
    }
  }

  @Output()
  public fromChange = new EventEmitter<number | undefined>();

  public get to(): number | undefined {
    return this._to;
  }

  @Input()
  public set to(v: number | undefined) {
    if (v !== this._to) {
      this._to = v;
      this.toChange.emit(v);
      this.valueChanged.emit();
    }
  }

  @Output()
  public toChange = new EventEmitter<number | undefined>();

  @Output()
  public valueChanged = new EventEmitter();

  public get rangeDisplay(): string[] {
    return [
      `<span class="text-xs text-indigo-500 rounded-sm">from</span> ${
        this.from
          ? this.timescale
            ? this.timePipe.transform(this.from, this.timescale)
            : this.from
          : 'any'
      }`,
      `<span class="text-xs text-indigo-500 rounded-sm">to</span> ${
        this.to
          ? this.timescale
            ? this.timePipe.transform(this.to, this.timescale)
            : this.to
          : 'any'
      }`,
    ];
  }

  ngAfterViewInit(): void {
    // if the values aren't set then open the popup
    // because it won't open automatically as we aren't
    // setting the filters array on app-filter
    if (!this._from && !this._to) {
      this.filter.openPopup();
    }
  }

  ngOnDestroy(): void {
    this.reset();
  }

  public reset(): void {
    this.from = undefined;
    this.to = undefined;
  }
}
