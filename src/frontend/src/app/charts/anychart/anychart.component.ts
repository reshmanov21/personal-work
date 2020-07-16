import { Component, Input, ElementRef, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { DataPoint } from 'src/app/models/data-point';
import { movingAverage } from 'src/app/models/moving-average';

import { AxisDomain } from 'd3';
import * as d3 from 'd3';

@Component({
  selector: 'app-anychart',
  template: '',
  styles: [
    `
      :host {
        display: inline-block;
        position: relative;
      }
    `,
  ],
})
export class AnychartComponent implements OnChanges, OnDestroy {
  private _data: DataPoint<AxisDomain>[];

  @Input()
  public set data(v: DataPoint<AxisDomain>[]) {
    this._data = v;
  }

  @Input()
  public sortOnValue = false;

  @Input()
  public rollingAverage: number;

  @Input()
  public yStartsAt0 = true;

  @Input()
  public yDomain: [number, number];

  @Input()
  public title: string;

  @Input()
  public showAxis = true;

  private chart: anychart.charts.Cartesian;
  private dataSet: anychart.data.Set;
  private averageSet: anychart.data.Set;
  private columnSeries: anychart.core.cartesian.series.Column;
  private lineSeries: anychart.core.cartesian.series.Line;

  constructor(private element: ElementRef<HTMLElement>) {
    this.chart = anychart.column().container(this.element.nativeElement).animation(true);
    this.chart.credits().enabled(false);
    this.dataSet = anychart.data.set();
    this.averageSet = anychart.data.set();

    this.columnSeries = this.chart.column(this.dataSet);
    this.lineSeries = this.chart.line(this.averageSet);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data || changes.sortOnValue || changes.rollingAverage) {
      if (this._data[0].x instanceof Date) {
        this.chart.xScale(anychart.scales.dateTime());
      }

      this._data = this._data.sort((a, b) => {
        if (this.sortOnValue) {
          return a.value - b.value;
        }

        if (typeof a.x === 'string') {
          return a.x.localeCompare(b.x as string);
        } else if (typeof a.x?.valueOf === 'function') {
          return a.x.valueOf() - (b.x as Date | { valueOf(): number })?.valueOf();
        }

        return (a.x as number) - (b.x as number);
      });

      this.dataSet.data(this._data);
      this.averageSet.data(movingAverage(this._data, this.rollingAverage));
    }

    if (changes.yDomain?.currentValue) {
      this.chart.yScale().minimum(this.yDomain[0]).maximum(this.yDomain[1]);
    } else {
      this.chart
        .yScale()
        .minimum(0)
        .maximum(d3.max(this._data.map((x) => x.value)));
    }

    this.chart.title(this.title).xAxis(this.showAxis).yAxis(this.showAxis).draw();
  }

  ngOnDestroy(): void {
    this.chart.dispose();
    this.chart = undefined;
  }
}
