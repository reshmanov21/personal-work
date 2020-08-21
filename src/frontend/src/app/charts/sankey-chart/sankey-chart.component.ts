import { Component, OnInit, OnDestroy, ElementRef } from '@angular/core';
import {
  Chart,
  ChartMetadata,
  CommonChartDataPoint,
  ChartSize,
  BaseChart,
} from 'src/app/models/chart';
import { FiltersService } from 'src/app/services/filters.service';

export const SankeyTypeKey = 'sankey';

export interface SankeyDataPoint {
  call_queue: string;
  to_queue: string;
  value: number;
}

@Component({
  selector: 'app-sankey-chart',
  template: ``,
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
export class SankeyChartComponent implements BaseChart<SankeyDataPoint>, OnDestroy {
  private _sankey: anychart.charts.Sankey;
  private _metadata: ChartMetadata;
  private _data: SankeyDataPoint[];

  public readonly availableSizes: ChartSize[];

  clicked = (_e: any) => {};

  constructor(private filtersService: FiltersService, private element: ElementRef) {}

  updateSize(_size: ChartSize): void {}

  updateMetadata(metadata: ChartMetadata): void {
    this._metadata = metadata;

    if (metadata.click_filter) {
      this.clicked = (e) => {
        const filter = this._data[e.pointIndex];
        const selectableFilter = this.filtersService.filters[metadata.click_filter][
          filter.call_queue
        ];
        selectableFilter.selected = !selectableFilter.selected;
        this.filtersService.updateFilters();
      };
    }
  }

  updateData(data: SankeyDataPoint[]): void {
    this._sankey?.dispose();
    this._sankey = anychart
      .sankey()
      .data(data.map((x) => ({ from: x.call_queue, to: x.to_queue, value: x.value })))
      // Set flow's normal and hovered fill
      .flow({
        normal: {
          fill: '#DFE0DF .6',
        },
        hovered: {
          fill: '#DFE0DF .9',
        },
      })
      // Set flow's normal and hovered fill
      .node({
        normal: {
          // tslint:disable-next-line: typedef
          fill() {
            return {
              keys: [
                anychart.color.lighten(this.sourceColor, 0.3),
                '.1 ' + anychart.color.lighten(this.sourceColor, 0.3),
                '.1 #FFFFFF',
              ],
              angle: -90,
            };
          },
          stroke: '#bbb',
        },
        hovered: {
          // tslint:disable-next-line: typedef
          fill() {
            return {
              keys: [
                anychart.color.darken(this.sourceColor, 0.3),
                '.1 ' + anychart.color.darken(this.sourceColor, 0.3),
                '.1 #FFFFFF',
              ],
              angle: -90,
            };
          },
          stroke: '#666',
        },
      })
      .padding(0, 50, 0, 50)
      .curveFactor(0.25)
      .nodeWidth(150)
      .nodePadding(8);

    this._sankey.credits().enabled(false);
    this._sankey.listen('dblClick', (e: any) => this.clicked(e));

    this._sankey.container(this.element.nativeElement).draw();

    this._data = data;
  }

  ngOnDestroy(): void {
    this._sankey?.dispose();
  }
}
