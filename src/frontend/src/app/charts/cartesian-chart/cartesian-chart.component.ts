import { Component, OnInit, ElementRef, OnDestroy } from '@angular/core';
import { ChartSize, ChartMetadata, Chart, ChartFormatPrefix } from 'src/app/models/chart';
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
  private data: CartesianDataPoint[];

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
      if (metadata.group) {
        this.click = (e) => {
          this.filtersService.setFilter(
            metadata.click as FilterNames,
            this.chart.getSeriesAt(e.itemIndex).meta('group'),
            true
          );

          this.filtersService.updateFilters();
        };
      } else {
        this.click = (e) => {
          this.filtersService.setFilter(
            metadata.click as FilterNames,
            metadata['remap.x']
              ? this.data[e.pointIndex][metadata['remap.x']]
              : this.data[e.pointIndex].x,
            true
          );

          this.filtersService.updateFilters();
        };
      }
    }
  }

  updateData(data: CartesianDataPoint[]): void {
    this.data = data;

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
      groupByArray(data, this.metadata.group as keyof CartesianDataPoint).forEach((group) => {
        this.addSeries(group.values, group.key);
      });

      this.chart.legend(true).listen('legendItemDblclick', (e) => this.click(e));
    } else {
      this.addSeries(data);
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

    // This will recurse into the anychart chart api and call the requested function
    // with the data supplied.
    // e.g. `format.chart.legend.itemsLayout=horizontal-expandable
    // will call this.chart.legend().itemsLayout('horizontal-expandable')
    Object.keys(this.metadata)
      .filter((x) => x.startsWith(ChartFormatPrefix))
      .forEach((key) => {
        let currentObj: unknown = this.chart;

        key
          .substring(`${ChartFormatPrefix}.`.length)
          .split('.')
          .forEach((methodName, index, methodNames) => {
            if (currentObj && typeof currentObj[methodName] === 'function') {
              // if we are at the last method name in the chain
              // call the method with the requested value
              if (index === methodNames.length - 1) {
                currentObj = currentObj[methodName](this.metadata[key]);
              } else {
                currentObj = currentObj[methodName]();
              }
            }
          });
      });

    this.chart.container(this.element.nativeElement).draw();
  }

  ngOnDestroy(): void {
    this.chart?.dispose();
  }

  private addSeries(data: CartesianDataPoint[], seriesName?: string): void {
    let dataSet: anychart.data.Set | anychart.data.Mapping = anychart.data.set(data);

    if (this.metadata['remap.x']) {
      dataSet = dataSet.mapAs({ x: this.metadata['remap.x'], value: 'value' });
    }

    let series: anychart.core.cartesian.series.Base;

    if (this.metadata.type === LineChartTypeKey) {
      series = this.chart.line(dataSet);
    } else if (this.metadata.type === BarChartTypeKey) {
      series = this.chart.bar(dataSet);
    } else if (this.metadata.type === ColumnChartTypeKey) {
      series = this.chart.column(dataSet);
    }

    if (this.metadata.type === BarChartTypeKey || this.metadata.type === ColumnChartTypeKey) {
      series.listen('dblclick', (e) => this.click(e));
    }

    if (seriesName) {
      series.name(seriesName).meta('group', seriesName);
    }
  }
}
