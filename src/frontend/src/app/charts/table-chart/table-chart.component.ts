import { Component, OnInit } from '@angular/core';
import { Chart, ChartSize, ChartMetadata } from 'src/app/models/chart';
import { Click } from 'src/app/components/table/table.component';
import { FiltersService } from 'src/app/services/filters.service';
import { FilterNames } from 'src/app/services/data-dictionary.service';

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

  constructor(private filtersService: FiltersService) {}

  updateSize(_size: ChartSize): void {
    throw new Error('Method not implemented.');
  }

  updateMetadata(metadata: ChartMetadata): void {
    Object.keys(metadata).forEach((meta) => {
      if (meta.startsWith('click.')) {
        // grab the number (column index) out of `click.#=column_name`
        // and set that as the column index to use for the click handler for the table
        this.click[+meta.split('.')[1]] = (cellValue: unknown) => {
          this.filtersService.setFilter(metadata[meta] as FilterNames, cellValue as string);
          this.filtersService.updateFilters();
        };
      }
    });
  }

  updateData(data: unknown[]): void {
    this.data = data;
  }
}
