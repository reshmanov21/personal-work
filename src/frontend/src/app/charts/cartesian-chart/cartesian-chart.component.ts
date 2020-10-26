import { Component, ElementRef, Inject, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { ChartSize, ChartMetadata, Chart, ChartFormatPrefix } from 'src/app/models/chart';
import { FilterSystem } from 'src/app/models/filters-system';
import { groupByArray } from 'src/app/models/group-by-array';

export const ColumnChartTypeKey = 'column';
export const BarChartTypeKey = 'bar';
export const LineChartTypeKey = 'line';

interface CartesianDataPoint {
  x: string;
  value: number;
}

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-cartesian-chart',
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

  public readonly availableSizes: ChartSize[];

  click = (_e: any) => {};

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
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
          this.filterSystem.setFilter(
            metadata.click,
            this.chart.getSeriesAt(e.itemIndex).meta('group'),
            true
          );

          this.filterSystem.updateFilters();
        };
      } else {
        this.click = (e) => {
          this.filterSystem.setFilter(
            metadata.click,
            metadata['remap.x']
              ? this.data[e.pointIndex][metadata['remap.x']]
              : this.data[e.pointIndex].x,
            true
          );

          this.filterSystem.updateFilters();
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
        .title(this.filterSystem.aliasOf[this.metadata['display.x']] || this.metadata['display.x']);
    }

    if (this.metadata['display.value']) {
      this.chart
        .yAxis()
        .title(
          this.filterSystem.aliasOf[this.metadata['display.value']] ||
            this.metadata['display.value']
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
