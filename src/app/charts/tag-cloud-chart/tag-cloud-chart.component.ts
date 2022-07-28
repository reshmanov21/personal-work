import { Component, ElementRef, Inject, OnDestroy, OnInit } from '@angular/core';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { Chart, ChartFormatPrefix, ChartMetadata } from 'src/app/models/chart';
import { FilterSystem } from 'src/app/models/filters-system';

export const TagCloudTypeKey = 'tagCloud';

interface TagCloudDataPoint {
  word: string;
  value: number;
}

@Component({
  selector: 'app-wordcloud-chart',
  template: ``,
  styles: [`
    :host {
      display: block;
      min-height: 20rem;
      height: 100%;
      width: 100%;
    }
  `],
})
export class TagCloudChartComponent implements Chart<TagCloudDataPoint>, OnDestroy {
  private chart: anychart.charts.TagCloud;
  private metadata: ChartMetadata;
  private data: TagCloudDataPoint[];

  click = (_e: any) => {};

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private element: ElementRef
  ) {}

  updateMetadata(metadata: ChartMetadata): void {
    this.metadata = metadata;
    if (metadata.click) {
      this.click = (e) => {
        this.filterSystem.setFilter(
          metadata.click,
          this.data[e.pointIndex][Object.keys(this.data[0])[0]],
          true
        );

        this.filterSystem.updateFilters();
      };
    }
  }

  updateData(data: TagCloudDataPoint[]): void {
    this.data = data;

    this.chart?.dispose();

    this.chart = anychart.tagCloud();

    this.chart.data(
      anychart.data.set(data).mapAs({ x: Object.keys(data[0])[0], value: Object.keys(data[0])[1] })
    );

    this.chart.listen('dblclick', (e) => this.click(e));

    this.chart.credits().enabled(false);

    if (this.metadata['display.value']) {
      this.chart.title(
        this.filterSystem.aliasOf[this.metadata['display.value']] || this.metadata['display.value']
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
                try {
                  currentObj = currentObj[methodName](JSON.parse(atob(this.metadata[key])));
                } catch (error) {
                  try {
                    currentObj = currentObj[methodName](atob(this.metadata[key]));
                  } catch (error) {
                    currentObj = currentObj[methodName](this.metadata[key]);
                  }
                }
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
}
