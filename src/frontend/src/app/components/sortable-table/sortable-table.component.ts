import { Component, OnInit, Input, Output, EventEmitter, PipeTransform, ViewChild, ElementRef } from '@angular/core';
import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';

export interface Click {
  [columnName: string]: (cell: unknown, row: unknown) => void;
}

@Component({
  selector: 'app-sortable-table',
  templateUrl: './sortable-table.component.html',
  styles: []
})
export class SortableTableComponent {
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;

  private _data: unknown[];
  private _sortOn: string;
  private _ascending = false;

  public get sortOn(): string {
    return this._sortOn;
  }

  @Input()
  public set sortOn(v: string) {
    this._sortOn = v;
    this.sortOnChange.emit(v);
  }

  @Output()
  public sortOnChange = new EventEmitter<string>();

  public get ascending(): boolean {
    return this._ascending;
  }

  @Input()
  public set ascending(v: boolean) {
    this._ascending = v;
    this.ascendingChange.emit(v);
  }

  @Output()
  public ascendingChange = new EventEmitter<boolean>();

  @Input()
  public prefix: unknown = {};

  @Input()
  public postfix: unknown = {};

  @Input()
  public click: Click = {};

  public get data(): unknown[] {
    return this._data;
  }

  @Input()
  public set data(v: unknown[]) {
    this._data = v;

    if (!this.sortOn && v && v.length > 0) {
      const columns = this.columns[0];
      this.sortOn = columns.length > 0 && columns;
    }
  }

  public get columns(): string[] {
    if (!this._data || this._data.length < 1 || !this._data[0]) {
      return [];
    }

    return Object.keys(this._data[0]);
  }

  public get rows(): any[] {
    if (!this._data || !this.sortOn) {
      return [];
    }

    return this._data.sort((a, b) => {
      if (
        typeof a[this.sortOn] === 'string' &&
        typeof b[this.sortOn] === 'string' &&
        a[this.sortOn] &&
        b[this.sortOn]
      ) {
        return this.ascending
          ? (b[this.sortOn] as string).localeCompare(a[this.sortOn])
          : (a[this.sortOn] as string).localeCompare(b[this.sortOn]);
      } else {
        return this.ascending ? a[this.sortOn] - b[this.sortOn] : b[this.sortOn] - a[this.sortOn];
      }
    });
  }

  public sort(column: string): void {
    if (this.sortOn === column) {
      this.ascending = !this.ascending;
    } else {
      this.sortOn = column;
    }
  }
}
