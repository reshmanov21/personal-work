import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { Import } from '../ingestion.component';

import { ScaleTime, Selection, scaleTime, select, timeHour } from 'd3';
import { sub } from 'date-fns';

export interface Bar {
  date: Date;
  item: Import;
}

export interface HoverState extends Bar {
  element: ElementRef<SVGElement>;
}

@Component({
  selector: 'app-prefix-histogram',
  templateUrl: './prefix-histogram.component.html',
  styleUrls: ['./prefix-histogram.component.scss'],
})
export class PrefixHistogramComponent implements AfterViewInit {
  @Input()
  public domain: [Date, Date];

  @Input()
  public data: Import[];

  @Input()
  public barGap = 3;

  @Input()
  public barHeight = 35;

  @Input()
  public matchWarnThreadhold: number;

  @Input()
  public matchErrorThreadhold: number;

  @Output()
  public barMouseEnter = new EventEmitter<HoverState>();

  @Output()
  public barMouseOut = new EventEmitter<HoverState>();

  @ViewChild('graph')
  public element: ElementRef;

  private x: ScaleTime<number, number>;
  private svg: Selection<SVGSVGElement, unknown, null, undefined>;
  private barGroups: Selection<SVGGElement, Bar, SVGSVGElement, unknown>;
  private intervals: Bar[];
  private barWidth: number;

  public get isNow(): boolean {
    return this.domain[1] > sub(new Date(), { hours: 1 });
  }

  @HostListener('window:resize', ['$event'])
  onResize(_event: Event): void {
    this.calculateResize();
  }

  constructor() {}

  ngAfterViewInit(): void {
    this.intervals = timeHour.range(this.domain[0], this.domain[1]).map((date) => ({
      date,
      item: this.data.find((dat) => (dat.hour_received as Date).getTime() === date.getTime()),
    }));

    const elementWidth = this.element.nativeElement.clientWidth;
    this.barWidth = elementWidth / this.intervals.length - this.barGap;

    this.x = scaleTime().domain(this.domain).range([0, elementWidth]);

    // append the svg object to the body of the page
    this.svg = select(this.element.nativeElement)
      .append('svg')
      .attr('width', '100%')
      .attr('height', this.barHeight + this.barGap * 2)
      .on('mouseleave', () => {
        this.barMouseOut.emit(undefined);
      });

    this.svg
      .append('defs')
      .append('pattern')
      .attr('id', 'diagonalHatch')
      .attr('patternUnits', 'userSpaceOnUse')
      .attr('width', 4)
      .attr('height', 4)
      .append('path')
      .attr('d', 'M-1,1 l2,-2 M0,4 l4,-4 M3,5 l2,-2')
      .style('stroke', '#f56565')
      .style('stroke-width', 1);

    this.barGroups = this.svg
      .selectAll()
      .data(this.intervals, (d) => d.date.getTime())
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${this.x(d.date)}, ${this.barGap * 2})`);

    this.barGroups
      .on('mouseleave', (_data, i, elements) => {
        select(elements[i]).selectAll('.darken').remove();
      })
      .on('mouseenter', (data, i, elements) => {
        this.barMouseEnter.emit({
          element: new ElementRef(elements[i]),
          date: data.date,
          item: data.item,
        });
        select(elements[i])
          .append('rect')
          .attr('class', 'bar darken fill-current text-gray-700 opacity-75')
          .attr('width', this.barWidth)
          .attr('height', this.barHeight);
      });

    this.barGroups
      .append('rect')
      .attr('class', 'bar fill-current text-gray-100')
      .attr('width', this.barWidth)
      .attr('height', this.barHeight);

    const activeBars = this.barGroups.filter((interval) => !!interval.item);

    activeBars
      .append('rect')
      .attr('class', 'bar fill-current text-gray-300')
      .attr('width', this.barWidth)
      .attr('height', this.barHeight);

    activeBars
      .append('rect')
      .attr('class', 'bar fill-current text-green-400')
      .attr('width', this.barWidth)
      .attr('height', (interval) => this.barHeight * interval.item.percent_matched)
      .attr('y', (interval) => this.barHeight - this.barHeight * interval.item.percent_matched);

    activeBars
      .filter((interval) => interval.item.percent_matched > 0)
      .append('rect')
      .attr(
        'class',
        (d) =>
          'bar fill-current ' +
          (d.item.percent_matched < this.matchErrorThreadhold
            ? 'text-red-500'
            : d.item.percent_matched < this.matchWarnThreadhold
            ? 'text-yellow-400'
            : 'text-gray-300')
      )
      .attr('width', this.barWidth)
      .attr(
        'height',
        (interval) => this.barHeight - this.barHeight * interval.item.percent_matched
      );

    activeBars
      .filter((interval) => interval.item.count_orphan_transcript > 0)
      .append('rect')
      .attr('class', 'bar')
      .attr('fill', 'url(#diagonalHatch)')
      .attr('shape-rendering', 'optimizeQuality')
      .attr('width', this.barWidth)
      .attr('height', this.barHeight);
  }

  private calculateResize(): void {
    const elementWidth = this.element.nativeElement.clientWidth;
    this.barWidth = elementWidth / this.intervals.length - this.barGap;

    this.x.range([0, elementWidth]);

    this.barGroups.attr('transform', (d) => `translate(${this.x(d.date)}, ${this.barGap * 2})`);
    this.svg.selectAll('.bar').attr('width', this.barWidth);
  }
}
