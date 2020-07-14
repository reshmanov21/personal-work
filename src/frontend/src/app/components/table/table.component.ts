import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnDestroy,
  ViewEncapsulation,
  AfterViewInit,
} from '@angular/core';
import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, SortDirection } from '@angular/material/sort';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface Click {
  [columnName: string]: (cell: unknown, row: unknown) => void;
}

@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class TableComponent implements OnInit, AfterViewInit, OnDestroy {
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;

  private destroy$ = new Subject<void>();

  private initialiseSortTo: string;

  @Input()
  public sortable = true;

  public get sortOn(): string {
    return this.dataSource.sort.active;
  }

  @Input()
  public set sortOn(v: string) {
    if (!this.dataSource.sort) {
      this.initialiseSortTo = v;
    }

    this.dataSource.sort?.sort({
      id: v,
      disableClear: false,
      start: this.dataSource.sort.direction as any,
    });
  }

  @Output()
  public sortOnChange = new EventEmitter<string>();

  public get direction(): SortDirection {
    return this.dataSource.sort.direction;
  }

  @Input()
  public set direction(v: SortDirection) {
    this.dataSource.sort.direction = v;
  }

  @Output()
  public directionChange = new EventEmitter<SortDirection>();

  @Input()
  public prefix: unknown = {};

  @Input()
  public postfix: unknown = {};

  @Input()
  public click: Click = {};

  @Input()
  public set data(v: unknown[]) {
    this.dataSource.data = v;
  }

  @ViewChild(MatSort, { static: true }) sort: MatSort;

  public get columns(): string[] {
    if (!this.dataSource || this.dataSource.data.length < 1 || !this.dataSource.data[0]) {
      return [];
    }

    return Object.keys(this.dataSource.data[0]);
  }

  public dataSource = new MatTableDataSource<unknown>();

  ngOnInit(): void {
    this.sort.sortChange.pipe(takeUntil(this.destroy$)).subscribe((sort) => {
      this.sortOnChange.emit(sort.active);
      this.directionChange.emit(sort.direction);
    });

    this.dataSource.sort = this.sort;

    if (this.initialiseSortTo) {
      this.dataSource.sort.sort({
        id: this.initialiseSortTo,
        disableClear: false,
        start: 'desc',
      });
    }
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
