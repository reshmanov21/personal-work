import { Component, OnDestroy, ElementRef, Inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { ChartMetadata, ChartSize, Chart } from 'src/app/models/chart';
import { FilterSystem } from 'src/app/models/filters-system';

export const SankeyTypeKey = 'sankey';

export interface SankeyDataPoint {
  call_queue: string;
  to_queue: string;
  value: number;
}

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-sankey-chart',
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
export class SankeyChartComponent implements Chart<SankeyDataPoint>, OnDestroy {
  private sankey: anychart.charts.Sankey;
  private click: ((value: string) => void)[] = [];

  public readonly availableSizes: ChartSize[];

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private element: ElementRef
  ) {}

  updateSize(_size: ChartSize): void {
    throw new Error('Method not implemented.');
  }

  updateMetadata(metadata: ChartMetadata): void {
    Object.keys(metadata).forEach((meta) => {
      if (meta.startsWith('click.')) {
        // grab the number (column index) out of `click.#=column_name`
        // and set that as the column index to use for the click handler for the table
        this.click[+meta.split('.')[1]] = (value: string) => {
          this.filterSystem.setFilter(metadata[meta], value as string);
          this.filterSystem.updateFilters();
        };
      }
    });
  }

  updateData(data: SankeyDataPoint[]): void {
    this.sankey?.dispose();
    this.sankey = anychart
      .sankey()
      .data(data.map((x) => ({ from: x.call_queue, to: x.to_queue, value: x.value })))
      // Set flow's normal and hovered fill
      .flow({
        normal: {
          fill: '#DFE0DF .6',
        },
        hovered: {
          fill: '#808080 .9',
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
      .padding(0, 25, 5, 25)
      .curveFactor(0.25)
      .nodeWidth(250)
      .nodePadding(8);

    this.sankey.credits().enabled(false);
    this.sankey.listen('dblClick', (e: any) => {
      if (this.click.length === 0) {
        return;
      }

      if (e.domTarget.tag && e.domTarget.tag.element) {
        const el = e.domTarget.tag.element;
        const type = el.type ? 'flow' : 'node';

        if (type === 'node') {
          const level = el.level;
          const name = el.name;

          if (this.click[level]) {
            this.click[level]((name as string).trim());
          }
        }

        if (type === 'flow') {
          Object.values<any>(el)
            .filter((x) => typeof x === 'object' && !!(x as any).name)
            .forEach(
              (elementFound, index) =>
                this.click[index] && this.click[index]((elementFound.name as string).trim())
            );
        }
      }
    });

    this.sankey.container(this.element.nativeElement).draw();
  }

  ngOnDestroy(): void {
    this.sankey?.dispose();
  }
}
