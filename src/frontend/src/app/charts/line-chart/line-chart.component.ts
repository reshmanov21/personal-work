import { Component, OnInit, ElementRef, OnDestroy } from '@angular/core';
import { ChartSize, ChartMetadata, Chart } from 'src/app/models/chart';
import { FiltersService } from 'src/app/services/filters.service';
import { groupByArray } from 'src/app/models/group-by-array';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

export const LineTypeKey = 'line';

interface LineDataPoint {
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
export class LineChartComponent implements Chart<LineDataPoint>, OnDestroy {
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

  updateData(data: LineDataPoint[]): void {
    this.chart?.dispose();
    this.chart = anychart.line();
    this.chart.credits().enabled(false);

    if (this.metadata.group) {
      groupByArray(data, this.metadata.group).forEach((group) => {
        this.chart.line(group.values).name(group.key).meta('group', group.key);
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
