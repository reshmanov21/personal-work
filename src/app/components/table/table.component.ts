import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnDestroy,
  ViewEncapsulation,
  Inject,
} from '@angular/core';
import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort, SortDirection } from '@angular/material/sort';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FilterSystem } from 'src/app/models/filters-system';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';

type Click = (cellValue: string) => void;

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-table',
  template: `
    <table class="app-table" cdk-table matSort [dataSource]="dataSource">
      <ng-container *ngFor="let column of columns; let columnIndex = index" [cdkColumnDef]="column">
        <ng-container *ngIf="sortable">
          <th cdk-header-cell *cdkHeaderCellDef fa-sort-header>
            {{ filterSystem.singularAliasOf[column] || column }}
          </th>
        </ng-container>
        <ng-container *ngIf="!sortable">
          <th cdk-header-cell *cdkHeaderCellDef>
            {{ filterSystem.singularAliasOf[column] || column }}
          </th>
        </ng-container>
        <td cdk-cell *cdkCellDef="let element; let rowIndex = index">
          <ng-container *ngIf="click[column]">
            <a tabindex="0" (click)="click[column].call(this, element[column])">{{
              element[column]
            }}</a>
          </ng-container>
          <ng-container *ngIf="!click[column]">
            {{ element[column] }}
          </ng-container>
        </td>
      </ng-container>

      <tr cdk-header-row *cdkHeaderRowDef="columns"></tr>
      <tr cdk-row *cdkRowDef="let row; columns: columns"></tr>
    </table>
  `,
  styleUrls: ['./table.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class TableComponent implements OnInit, OnDestroy {
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;

  private readonly destroy$ = new Subject<void>();

  private initialiseSortTo: string;

  @Input()
  public sortable = true;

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

  @Input()
  public set direction(v: SortDirection) {
    this.sort.direction = v;
  }

  @Output()
  public dataSorted = new EventEmitter<unknown[]>();

  @Input()
  public prefix: unknown = {};

  @Input()
  public postfix: unknown = {};

  @Input()
  public set data(v: unknown[]) {
    if (v && v[0]) {
      this.columns = Object.keys(v[0]);
      this.dataSource.data = v;

      this.columns.forEach((c) => {
        const filter = this.filterSystem.filters
          .filter((x) => !x.dictionary.binary_filter_name)
          .find((x) => x.dictionary.data_field === c);

        if (filter) {
          this.click[c] = (cellValue: string) => {
            this.filterSystem.setFilter(c, cellValue, true);
            this.filterSystem.updateFilters();
          };
        }
      });
    }
  }

  @ViewChild(MatSort, { static: true }) sort: MatSort;

  public click: Click[] = [];
  public columns: string[] = [];

  public dataSource = new MatTableDataSource<unknown>();

  constructor(@Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem) {}

  ngOnInit(): void {
    this.sort.sortChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.dataSorted.emit(this.dataSource.sortData(this.dataSource.data, this.sort));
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
