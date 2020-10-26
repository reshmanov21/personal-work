import { Component, Inject, OnInit } from '@angular/core';
import { Chart, ChartSize, ChartMetadata } from 'src/app/models/chart';
import { Click } from 'src/app/components/table/table.component';
import { ActivatedRoute } from '@angular/router';
import { FilterSystem } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

export const TableTypeKey = 'table';

@Component({
  selector: 'app-table-chart',
  template: '<app-table [click]="click" [data]="data"></app-table>',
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
export class TableChartComponent implements Chart<unknown> {
  public click: Click[] = [];
  public data: unknown[];

  availableSizes: ChartSize[];

  constructor(@Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem) {}

  updateSize(_size: ChartSize): void {
    throw new Error('Method not implemented.');
  }

  updateMetadata(metadata: ChartMetadata): void {
    Object.keys(metadata).forEach((meta) => {
      if (meta.startsWith('click.')) {
        // grab the number (column index) out of `click.#=column_name`
        // and set that as the column index to use for the click handler for the table
        this.click[+meta.split('.')[1]] = (cellValue: unknown) => {
          this.filterSystem.setFilter(metadata[meta], cellValue as string);
          this.filterSystem.updateFilters();
        };
      }
    });
  }

  updateData(data: unknown[]): void {
    this.data = data;
  }
}
