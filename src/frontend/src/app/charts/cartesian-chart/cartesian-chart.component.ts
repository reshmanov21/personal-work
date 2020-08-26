import { Component, OnInit, ElementRef, OnDestroy } from '@angular/core';
import { ChartSize, ChartMetadata, Chart } from 'src/app/models/chart';
import { FiltersService } from 'src/app/services/filters.service';
import { groupByArray } from 'src/app/models/group-by-array';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

export const ColumnChartTypeKey = 'column';
export const BarChartTypeKey = 'bar';
export const LineChartTypeKey = 'line';

interface CartesianDataPoint {
  x: string;
  value: number;
}

@Component({
  selector: 'app-line-chart',
  template: '',
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        width: 100%;
      }
    `,
  ],
})
export class CartesianChartComponent implements Chart<CartesianDataPoint>, OnDestroy {
  private chart: anychart.charts.Cartesian;
  private metadata: ChartMetadata;

  readonly availableSizes: ChartSize[];

  click = (_e: any) => {};

  constructor(
    private filtersService: FiltersService,
    private dictionary: DataDictionaryService,
    private element: ElementRef
  ) {}

  updateSize(size: ChartSize): void {
    throw new Error('Method not implemented.');
  }

  updateMetadata(metadata: ChartMetadata): void {
    this.metadata = metadata;

    if (metadata.click) {
      this.click = (e) => {
        this.filtersService.setFilter(
          metadata.click as FilterNames,
          this.chart.getSeriesAt(e.itemIndex).meta('group'),
          true
        );

        this.filtersService.updateFilters();
      };
    }
  }

  updateData(data: CartesianDataPoint[]): void {
    if (this.metadata['remap.x']) {
      data = data.map((point) => ({ x: point[this.metadata['remap.x']], value: point.value }));
    }

    this.chart?.dispose();

    if (this.metadata.type === LineChartTypeKey) {
      this.chart = anychart.line();
    } else if (this.metadata.type === BarChartTypeKey) {
      this.chart = anychart.bar();
    } else if (this.metadata.type === ColumnChartTypeKey) {
      this.chart = anychart.column();
    }

    this.chart.credits().enabled(false);

    if (this.metadata.group) {
      groupByArray(data, this.metadata.group).forEach((group) => {
        let series: anychart.core.cartesian.series.Base;

        if (this.metadata.type === LineChartTypeKey) {
          series = this.chart.line(group.values);
        } else if (this.metadata.type === BarChartTypeKey) {
          series = this.chart.bar(group.values);
        } else if (this.metadata.type === ColumnChartTypeKey) {
          series = this.chart.column(group.values);
        }

        series.name(group.key).meta('group', group.key);
      });

      this.chart.legend(true).listen('legendItemDblclick', (e) => this.click(e));
    } else {
      this.chart.data(data);
    }

    if (this.metadata['display.x']) {
      this.chart
        .xAxis()
        .title(this.dictionary.aliasOf[this.metadata['display.x']] || this.metadata['display.x']);
    }

    if (this.metadata['display.value']) {
      this.chart
        .yAxis()
        .title(
          this.dictionary.aliasOf[this.metadata['display.value']] || this.metadata['display.value']
        );
    }

    this.chart.container(this.element.nativeElement).draw();
  }

  ngOnDestroy(): void {
    this.chart?.dispose();
  }
}
