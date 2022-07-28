import {
  Component,
  OnInit,
  ElementRef,
  Input,
  OnDestroy,
  ViewEncapsulation,
  HostBinding,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Inject,
} from '@angular/core';

import { Subject } from 'rxjs';
import { loadingTap } from 'src/app/map-with-loading';
import { takeUntil } from 'rxjs/operators';
import { DateFilter } from 'src/app/models/filters';
import { FilterSystem } from 'src/app/models/filters-system';
import { emptyDatefilters } from 'src/app/services/interaction-filter-system.service';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { ScaleTime, ScaleLinear, Axis } from 'd3';
import { databaseTimestamp } from 'src/app/models/utils';
import * as d3 from 'd3';

export type BrushTimelineData = { date: Date; value: number };

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-brush-timeline',
  template: `
    <app-alert type="error" *ngIf="chartError">{{ chartError }}</app-alert>
    <app-alert type="warn" *ngIf="chartWarn">{{ chartWarn }}</app-alert>
    <div
      *ngIf="chartLoading && data.length < 1"
      class="w-full h-full flex items-center justify-center"
    >
      Loading...
    </div>
  `,
  styleUrls: ['./brush-timeline.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrushTimelineComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private _observer: ResizeObserver;

  private _x: ScaleTime<number, number>;
  private _y: ScaleLinear<number, number>;

  private _xAxis: Axis<Date>;
  private _yAxis: Axis<number>;

  private _area: d3.Area<BrushTimelineData>;
  private _path: d3.Selection<SVGPathElement, BrushTimelineData[], null, undefined>;
  private _brush: d3.BrushBehavior<unknown>;

  private dateFilter: DateFilter;
  private selectedRange: [Date, Date];

  public data: BrushTimelineData[] = [];

  public chartLoading = true;
  public chartError?: string | unknown;
  public chartWarn?: string | unknown;

  @HostBinding('class.block')
  @HostBinding('class.w-full')
  @HostBinding('class.h-full')
  hostClass = true;

  @Input()
  public margin: { top: number; right: number; bottom: number; left: number } = {
    top: 0,
    right: 0,
    bottom: 16,
    left: 40,
  };

  constructor(
    @Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem,
    private readonly element: ElementRef<HTMLElement>,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.dateFilter = this.filterSystem.filters.find(
      (x): x is DateFilter => x instanceof DateFilter
    );

    this.selectedRange = [this.dateFilter.from, this.dateFilter.to];

    this._x = d3.scaleTime();
    this._y = d3.scaleLinear();

    const svg = d3
      .select(this.element.nativeElement)
      .append('svg')
      .attr('height', '100%')
      .attr('width', '100%')
      .attr('hidden', true);

    this._area = d3
      .area<BrushTimelineData>()
      .curve(d3.curveStep)
      .x((d) => this._x(d.date))
      .y0(0)
      .y1((d) => this._y(d.value));

    this._path = svg.append('path').datum(this.data).attr('class', 'area').attr('d', this._area);

    this._xAxis = d3.axisBottom<Date>(this._x);
    this._yAxis = d3.axisLeft<number>(this._y).ticks(2).tickFormat(d3.format('~s'));

    svg.append('g').attr('class', 'xaxis').call(this._xAxis);
    svg.append('g').attr('class', 'yaxis').call(this._yAxis);

    this._brush = d3.brushX().on('end', () => {
      // if the update is coming from a brush.move() event this will be null
      // don't update to ensure we don't encounter infinite loops
      if (!d3.event.sourceEvent) {
        return;
      }

      const selection = d3.event.selection;

      if (selection && !isNaN(selection[0]) && !isNaN(selection[1])) {
        const dateSelection: [Date, Date] = selection.map(this._x.invert);

        this.dateFilter.dateRange = undefined;
        this.dateFilter.from = dateSelection[0];
        this.dateFilter.to = dateSelection[1];

        this.filterSystem.markChanged();
        this.filterSystem.updateFilters();
      }
    });

    svg.append('g').attr('class', 'brushy').call(this._brush);

    const rect = this.element.nativeElement.getBoundingClientRect();
    this.updateSizing(rect.height, rect.width);

    this._observer = new ResizeObserver((entries) => {
      const height =
        entries[0].contentBoxSize[0].blockSize ??
        entries[0].borderBoxSize[0].blockSize ??
        entries[0].contentRect[0].height;
      const width =
        entries[0].contentBoxSize[0].inlineSize ??
        entries[0].borderBoxSize[0].blockSize ??
        entries[0].contentRect[0].width;

      this.updateSizing(height, width);
    });

    this._observer.observe(this.element.nativeElement);

    this.filterSystem
      .getChart<{
        rowId: number;
        call_recording_date: string;
        interaction_count: string;
        // TODO: remove as any
      }>('dynamic_bi', undefined, {
        chart_config: [
          {
            config_item: 'attribute_list',
            config_value: ['call_recording_id', 'call_recording_date'],
          },
          { config_item: 'dimension_list', config_value: ['call_recording_date'] },
          {
            config_item: 'function_list',
            config_value: ['count(call_recording_id) as interaction_count'],
          },
          { config_item: 'sort_order', config_value: ['call_recording_date'] },
        ],
        user_filters: emptyDatefilters,
      } as any)
      .pipe(
        loadingTap((data) => {
          this.data = data.map((x) => ({
            date: databaseTimestamp(x.call_recording_date),
            value: +x.interaction_count,
          }));

          this.selectedRange = [this.dateFilter.from, this.dateFilter.to];

          this.updateCharts();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.chartLoading = result.loading;
        this.chartError = result.error;
        this.chartWarn = result.warn;

        if (result.data) {
          svg.attr('hidden', undefined);
        } else if (result.error || result.warn) {
          svg.attr('hidden', true);
        }

        this.cd.detectChanges();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this._observer.disconnect();
  }

  public updateCharts(): void {
    if (!this.data) {
      return;
    }

    const dates = d3.extent(this.data.map((x) => x.date));

    this._x.domain(dates);
    this._y.domain([0, d3.max(this.data.map((x) => x.value))]);

    this._path.datum(this.data).attr('d', this._area);

    d3.select('.xaxis').call(this._xAxis);
    d3.select('.yaxis').call(this._yAxis);

    const brushy = d3.select('.brushy').call(this._brush);

    if (this.selectedRange) {
      brushy.call(
        this._brush.move,
        [d3.max([dates[0], this.selectedRange[0]]), d3.min([dates[1], this.selectedRange[1]])].map(
          this._x
        )
      );
    }
  }

  private updateSizing(height: number, width: number): void {
    this._x.range([this.margin.left, width - this.margin.right]);
    this._y.range([height - this.margin.bottom, this.margin.top]);
    this._area.y0(height - this.margin.bottom);

    d3.select('.xaxis').attr('transform', `translate(0, ${height - this.margin.bottom})`);
    d3.select('.yaxis').attr('transform', `translate(${this.margin.left}, 0)`);

    this._brush.extent([
      [this.margin.left, this.margin.top],
      [width - this.margin.right, height - this.margin.bottom],
    ]);

    this.updateCharts();
  }
}
