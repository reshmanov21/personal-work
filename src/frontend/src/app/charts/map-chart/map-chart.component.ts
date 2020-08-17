import { Component, ElementRef, OnDestroy, OnInit, AfterViewInit } from '@angular/core';

import { Chart, ChartSize, ChartMetadata, BaseChartDataPoint } from 'src/app/models/chart';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-map-chart',
  template: `<h2 *ngIf="name" [class]="'mb-2 whitespace-no-wrap'">
    {{ name }}
  </h2>`,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
      }
    `,
  ],
})
export class MapChartComponent implements Chart, OnDestroy {
  public static readonly Type: 'map';

  private _map: anychart.charts.Map;
  private _metadata: ChartMetadata;
  private _data: BaseChartDataPoint[];

  public readonly availableSizes: ChartSize[];

  public name: string;

  clicked = (_e: any) => {};

  constructor(private filtersService: FiltersService, private element: ElementRef) {}

  updateSize(_size: ChartSize): void {}

  updateMetadata(metadata: ChartMetadata): void {
    this._metadata = metadata;
    this.name = metadata.name;

    if (metadata.click_filter) {
      this.clicked = (e) => {
        const filter = this._data[e.pointIndex];
        const selectableFilter = this.filtersService.filters[metadata.click_filter][filter.id];
        selectableFilter.selected = !selectableFilter.selected;
        this.filtersService.updateFilters();
      };
    }
  }

  updateData(data: BaseChartDataPoint[]): void {
    this._map?.dispose();
    this._map = anychart.map().interactivity({ selectionMode: 'none' });

    if (this._metadata.map === 'united_states_of_america') {
      this._map.geoData('anychart.maps.united_states_of_america').geoIdField('name');
    }

    this._map
      .choropleth(data)
      .colorScale(anychart.scales.linearColor('#e9d8fd', '#6b46c1'))
      .hovered()
      .fill('#ed64a6');

    this._map.credits().enabled(false);
    this._map.background('transparent');
    this._map.listen('pointDblClick', (e: any) => this.clicked(e));

    this._map.container(this.element.nativeElement).draw();

    this._data = data;
  }

  ngOnDestroy(): void {
    this._map?.dispose();
  }
}
