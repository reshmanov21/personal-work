import { Component, OnInit, Input, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { DataPoint } from 'src/app/models/data-point';

import { Selection, ScaleLinear, ScaleBand, AxisDomain, BaseType, Line, mouse } from 'd3';
import * as d3 from 'd3';
import { movingAverage } from 'src/app/models/moving-average';

@Component({
  selector: 'app-bar-chart',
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
export class BarChartComponent implements OnInit, OnChanges {
  private titleHeight = 10;
  private titleChartMargin = 5;
  private leftAxisMargin = 35;
  private bottomAxisMargin = 20;
  private tickFontSize = 10;
  private width = 350;
  private height = 250;
  private _sortedData: DataPoint<AxisDomain>[];

  private _x: ScaleBand<AxisDomain>;
  private _y: ScaleLinear<number, number>;
  private _xaxis: Selection<SVGElement, unknown, null, undefined>;
  private _yaxis: Selection<SVGElement, unknown, null, undefined>;

  private _bar: Selection<
    Element | d3.EnterElement | Document | Window | SVGRectElement,
    DataPoint<AxisDomain>,
    SVGGElement,
    unknown
  >;

  private _averageLine: Line<DataPoint<AxisDomain>>;
  private _averagePath: Selection<SVGPathElement, unknown, null, undefined>;

  private get _xaxisFn(): any {
    return (g: Selection<BaseType, unknown, BaseType, unknown>) =>
      g
        .attr(
          'transform',
          `translate(0,${this.height - (this.margin.bottom + this.bottomAxisMargin)})`
        )
        .call(d3.axisBottom(this._x))
        .selectAll('.tick > text')
        .style('font-size', this.tickFontSize + 'px');
  }

  private get _yaxisFn(): any {
    return (g: Selection<BaseType, unknown, BaseType, unknown>) =>
      g
        .attr('transform', `translate(${this.margin.left + this.leftAxisMargin},0)`)
        .call(d3.axisLeft(this._y).tickFormat(d3.format('~s')));
  }

  @Input()
  public set data(v: DataPoint<AxisDomain>[]) {
    this._sortedData = v;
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

  @Input()
  public margin: { top: number; right: number; bottom: number; left: number } = {
    top: 0,
    right: 10,
    bottom: 0,
    left: 0,
  };

  constructor(private element: ElementRef<HTMLElement>) {}

  ngOnChanges(_changes: SimpleChanges): void {
    if (this._sortedData) {
      this._sortedData = this._sortedData.sort((a, b) => {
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
    } else {
      this._sortedData = [];
    }

    this.updateCharts();
  }

  ngOnInit(): void {
    if (!this._sortedData) {
      throw new Error('Cannot render chat without `data` being set. `data` is a required input.');
    }

    this._x = d3.scaleBand().padding(0.1);
    this._y = d3.scaleLinear().nice();

    const svg = d3
      .select(this.element.nativeElement)
      .append('svg')
      .attr('width', '100%')
      .attr('viewBox', '0 0 ' + this.width + ' ' + this.height)
      .attr('preserveAspectRatio', 'xMaxYMax');

    svg
      .append('text')
      .attr(
        'x',
        this.width / 2 + (this.margin.left + (this.showAxis ? this.leftAxisMargin : 0)) / 2
      )
      .attr('y', this.titleHeight)
      .attr('text-anchor', 'middle')
      .style('font-size', '.75rem')
      .text(this.title);

    this._bar = svg
      .append('g')
      .attr('class', 'chart-bar')
      .selectAll('rect')
      .data(this._sortedData)
      .join('rect')
      .attr('id', (_, i) => 'bar__' + i)
      .style('mix-blend-mode', 'multiply')
      .style('opacity', 0.75);

    this._averageLine = d3
      .line<DataPoint<AxisDomain>>()
      .x((d) => this._x(d.x as any))
      .y((d) => this._y(d.value))
      .curve(d3.curveBasis);

    this._averagePath = svg.append('path').attr('class', 'average-path');

    this._xaxis = svg.append('g').call(this._xaxisFn);
    this._yaxis = svg.append('g').call(this._yaxisFn);

    const tooltip = svg.append('g');

    svg
      .append('rect')
      .style('fill', 'none')
      .style('pointer-events', 'all')
      .attr('width', this.width)
      .attr('height', this.height)
      .on('mouseout', () => {
        tooltip.call(this.callout(0), null);
      })
      .on('mousemove', (d, i, elements) => {
        if (this._sortedData.length < 1) {
          return;
        }

        const mx = d3.mouse(elements[i])[0];

        let element: DataPoint<AxisDomain>;

        // tslint:disable-next-line: prefer-for-of
        for (let index = 0; index < this._sortedData.length; index++) {
          element = this._sortedData[index];

          if (this._x(element.x) >= mx) {
            element = this._sortedData[Math.max(0, index - 1)];

            this._bar
              .style('stroke', 'none')
              .style('opacity', 0.75)
              .select('bar__' + index)
              .style('stroke', 'black')
              .style('opacity', 1);

            break;
          }
        }

        const x = this._x(element.x) + this._x.bandwidth() / 2;

        tooltip.style('transform', `translate(${x}px,${this._y(element.value)}px)`).call(
          this.callout(x),
          `${element.x}
${element.value}`
        );
      });

    this.updateCharts();
  }

  private callout(globalX: number): any {
    const svgWidth = this.width;

    return (g, value) => {
      if (!value) {
        return g.style('display', 'none');
      }

      g.style('display', null).style('pointer-events', 'none').style('font', '10px sans-serif');

      const rect = g
        .selectAll('rect')
        .data([null])
        .join('rect')
        .attr('fill', 'white')
        .attr('stroke', 'black');

      const text = g
        .selectAll('text')
        .data([null])
        .join('text')
        .call((t: any) =>
          t
            .selectAll('tspan')
            .data((value + '').split(/\n/))
            .join('tspan')
            .attr('y', (_: any, i: number) => i * 1.1 + 'em')
            .style('font-weight', (_: any, i: number) => (i ? null : 'bold'))
            .text((d: any) => d)
        );

      const bounds = text.node().getBBox();
      const tooLarge = globalX + bounds.width > svgWidth;

      text.selectAll('tspan').attr('x', tooLarge ? -bounds.width + 3 : 0);

      const newBounds = text.node().getBBox();

      rect.attr('x', newBounds.x - 3);
      rect.attr('y', newBounds.y - 3);
      rect.attr('height', newBounds.height + 6);
      rect.attr('width', newBounds.width + 6);
    };
  }

  private updateCharts(): void {
    if (!this._bar) {
      return;
    }

    const keys = this._sortedData.map((d) => d.x);
    const values = this._sortedData.map((d) => d.value);

    this._x
      .domain(keys)
      .range([
        this.margin.left + (this.showAxis ? this.leftAxisMargin : 0),
        this.width - this.margin.right,
      ]);

    this._y.range([
      this.height - (this.margin.bottom + (this.showAxis ? this.bottomAxisMargin : 0)),
      this.margin.top + this.title ? this.titleHeight + this.titleChartMargin : 0,
    ]);

    this._bar.attr('width', () => (this._x as ScaleBand<string>).bandwidth());

    if (this.yDomain) {
      this._y.domain(this.yDomain);
    } else if (this.yStartsAt0) {
      this._y.domain([0, d3.max(values)]);
    } else {
      this._y.domain(d3.extent(values));
    }

    this._averagePath.data([movingAverage(this._sortedData, this.rollingAverage)]);

    const t = d3.transition().duration(600);

    this._bar
      .data(this._sortedData, (d) => d.x as any)
      .order()
      .transition(t)
      .attr('x', (d) => this._x(d.x))
      .attr('y', (d) => this._y(d.value))
      .attr('height', (d) => this._y(0) - this._y(d.value));

    this._xaxis
      .transition(t)
      .call(this._xaxisFn as any)
      .style('opacity', this.showAxis ? 1 : 0)
      .selectAll('.tick');

    this._yaxis
      .transition(t)
      .style('opacity', this.showAxis ? 1 : 0)
      .call(this._yaxisFn as any)
      .selectAll('.tick');

    this._averagePath.transition(t).attr('d', this._averageLine);
  }
}
