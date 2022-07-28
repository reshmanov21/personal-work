import { Component, OnInit, Input, ElementRef } from '@angular/core';
import { DataPoint } from 'src/app/models/data-point';
import { isDate } from 'date-fns';
import { LocaleService } from 'src/app/services/locale.service';
import { AxisDomain } from 'd3';
import * as d3 from 'd3';

@Component({
  selector: 'app-heatline-chart',
  template: ``,
  styles: [],
})
export class HeatlineChartComponent implements OnInit {
  private textHeight = 20;

  @Input()
  public barWidth = 4;

  @Input()
  public barGap = 2;

  @Input()
  public barHeight = 18;

  @Input()
  public focusBarHeight = 35;

  @Input()
  public showDataValues = true;

  @Input()
  public yDomain: [number, number];

  @Input()
  public data: DataPoint<AxisDomain>[];

  @Input()
  public margin: { top: number; right: number; bottom: number; left: number } = {
    top: 2,
    right: 2,
    bottom: 2,
    left: 2,
  };

  constructor(
    private readonly element: ElementRef<HTMLElement>,
    private readonly localeService: LocaleService
  ) {}

  ngOnInit(): void {
    if (!this.data) {
      throw new Error('Cannot render chat without `data` being set. `data` is a required input.');
    }

    const useDateHandling = isDate(this.data[0].x);

    const remap = {};
    this.data.forEach((d) => {
      remap[d.x.valueOf ? d.x.valueOf() : (d.x as number)] = d.value;
    });

    // Build X scales and axis:
    let x: d3.ScaleLinear<number, number> | d3.ScaleBand<string> | d3.ScaleTime<number, number>;
    let xDomain: AxisDomain[];
    let xFilled: AxisDomain[];

    if (typeof this.data[0].x === 'string') {
      xDomain = this.data.map((d) => d.x);
      xFilled = xDomain;
    } else if (useDateHandling) {
      const data = this.data.map((d) => d.x as Date);
      xDomain = d3.extent(data);
      xFilled = data;
    } else {
      xDomain = d3.extent(this.data.map((d) => d.x) as any);
      xFilled = d3.range(
        xDomain[0].valueOf ? (xDomain[0].valueOf() as number) : (xDomain[0] as number),
        xDomain[1].valueOf ? (xDomain[1].valueOf() as number) : (xDomain[1] as number) + 1
      );
    }

    // Build X scales and axis:
    if (typeof this.data[0].x === 'number') {
      x = d3.scaleLinear().domain(xDomain as number[]);
    } else if (typeof this.data[0].x === 'string') {
      x = d3.scaleBand().domain(xDomain as string[]);
    } else if (useDateHandling) {
      x = d3.scaleTime().domain(xDomain as Date[]);
    }

    // set the dimensions and margins of the graph
    const width =
      (this.barWidth + this.barGap) * xFilled.length + this.margin.left + this.margin.right;
    const height =
      this.barHeight +
      this.margin.top +
      this.margin.bottom +
      (this.showDataValues ? this.textHeight : 0);

    x.range([this.margin.left, width - this.margin.right]);

    // append the svg object to the body of the page
    const svg = d3
      .select(this.element.nativeElement)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    // Build color scale
    const yExtent = d3.extent(this.data.map((d) => d.value));

    // Check if yDomain input is set, if so, use that (add 0 to front if doesn't have it)
    // otherwise use the data passed in (add 0 to front if it also doesn't have it)
    // i.e. ensure the yDomain *always* has [0, 1, xxx] or [0, xxx, xxx]
    const yDomain = this.yDomain
      ? this.yDomain[0] === 0
        ? [0, 1, this.yDomain[1]]
        : [0, ...this.yDomain]
      : yExtent[0] === 0
      ? [0, 1, yExtent[1]]
      : [0, ...yExtent];

    const y = d3
      .scaleLinear()
      .domain(yDomain)
      .range(['#e2e8f0', '#c3dafe', '#4c51bf' as any]);

    // If there are no values above 0, just set a dummy value so 0s appear as gray
    if (!y.domain().find((d) => d > 0)) {
      y.domain([0, 1]);
    }

    const bars = svg
      .selectAll()
      .data(xFilled)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', (d) => x(d as any))
      .attr('width', this.barWidth)
      .attr('height', this.barHeight)
      .attr('pointer-events', 'all')
      .style('fill', (d) => y(remap[d.valueOf ? d.valueOf() : (d as number)] ?? 0));

    if (this.showDataValues) {
      const startText = svg
        .append('text')
        .attr('font-size', '15px')
        .attr('fill', '#999')
        .attr('alignment-baseline', 'middle')
        .attr('transform', `translate(0, ${height - this.margin.bottom - this.textHeight / 2})`)
        .text(this.format(xDomain[0]));

      const endText = svg
        .append('text')
        .attr('font-size', '15px')
        .attr('fill', '#999')
        .attr('alignment-baseline', 'middle')
        .attr('text-anchor', 'end')
        .attr(
          'transform',
          `translate(${width - this.margin.right}, ${
            height - this.margin.bottom - this.textHeight / 2
          })`
        )
        .text(this.format(xDomain[xDomain.length - 1]));

      bars
        .on('mouseout', (_, i, elements) => {
          startText.text(this.format(xDomain[0]));
          endText.text(this.format(xDomain[xDomain.length - 1] as any));
          bars.attr('opacity', 1);
          d3.select(elements[i]).attr('height', this.barHeight);
        })
        .on('mousemove', (d, i, elements) => {
          startText.text(this.format(d));
          endText.text(this.format(remap[d.valueOf ? d.valueOf() : (d as number)]) ?? '0');
          bars.attr('opacity', 0.5);
          d3.select(elements[i]).attr('height', height).attr('opacity', 1);
        });
    }
  }

  private format(value: AxisDomain): string {
    return isDate(value)
      ? this.localeService.format(value as Date, { type: 'date' })
      : (value as any);
  }
}
