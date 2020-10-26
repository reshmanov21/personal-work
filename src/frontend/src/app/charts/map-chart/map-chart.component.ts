import { Component, ElementRef, Inject, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { Chart, ChartSize, ChartMetadata } from 'src/app/models/chart';
import { FilterSystem } from 'src/app/models/filters-system';
import { FilterNames } from 'src/app/services/interaction-filter-system.service';

export const MapTypeKey = 'map';

export interface MapDataPoint {
  id: string;
  value: number;
}

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-map-chart',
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
export class MapChartComponent implements Chart<MapDataPoint>, OnDestroy {
  private map: anychart.charts.Map;
  private metadata: ChartMetadata;
  private data: MapDataPoint[];

  public readonly availableSizes: ChartSize[];

  click = (_e: any) => {};

  constructor(
    @Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem,
    private element: ElementRef
  ) {}

  updateSize(_size: ChartSize): void {
    throw new Error('Method not implemented.');
  }

  updateMetadata(metadata: ChartMetadata): void {
    this.metadata = metadata;

    if (metadata.click) {
      this.click = (e) => {
        this.filterSystem.setFilter(
          metadata.click as FilterNames,
          this.data[e.pointIndex].id,
          true
        );

        this.filterSystem.updateFilters();
      };
    }
  }

  updateData(data: MapDataPoint[]): void {
    this.data = data;

    this.map?.dispose();
    this.map = anychart.map().interactivity({ selectionMode: 'none' });

    if (this.metadata.map === 'united_states_of_america') {
      this.map.geoData('anychart.maps.united_states_of_america').geoIdField('name');
    }

    this.map
      .choropleth(data)
      .colorScale(anychart.scales.linearColor('#e9d8fd', '#6b46c1'))
      .hovered()
      .fill('#ed64a6');

    this.map.credits().enabled(false);
    this.map.background('transparent');
    this.map.listen('pointDblClick', (e: any) => this.click(e));

    this.map.container(this.element.nativeElement).draw();
  }

  ngOnDestroy(): void {
    this.map?.dispose();
  }
}
