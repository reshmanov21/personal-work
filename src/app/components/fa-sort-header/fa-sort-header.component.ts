import { coerceBooleanProperty } from '@angular/cdk/coercion';
import {
  ChangeDetectorRef,
  Component,
  Input,
  OnDestroy,
  OnInit,
  Optional,
  Inject,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  HostListener,
  HostBinding,
} from '@angular/core';
import { MatSort, MatSortable, SortDirection, MatSortHeaderIntl } from '@angular/material/sort';
import { CdkColumnDef } from '@angular/cdk/table';
import { merge, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';

/**
 * Applies sorting behavior (click to change sort) and styles to an element, including an
 * arrow to display the current sort direction.
 *
 * Must be provided with an id and contained within a parent MatSort directive.
 *
 * If used on header cells in a CdkTable, it will automatically default its id from its containing
 * column definition.
 */
@Component({
  // tslint:disable-next-line: component-selector
  selector: '[fa-sort-header]',
  exportAs: 'faSortHeader',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center cursor-pointer">
      <button
        type="button"
        [attr.disabled]="isDisabled() || null"
      >
        <ng-content></ng-content>
      </button>

      <span *ngIf="!isDisabled()" class="ml-1 sm:ml-2 text-blue-500">
        <fa-icon *ngIf="!isSorted()" [icon]="faSort"></fa-icon>
        <ng-container *ngIf="isSorted()">
          <fa-icon *ngIf="_arrowDirection === 'asc'" [icon]="faSortUp"></fa-icon>
          <fa-icon *ngIf="_arrowDirection === 'desc'" [icon]="faSortDown"></fa-icon>
        </ng-container>
      </span>
    </div>
  `,
})
export class FaSortHeaderComponent implements MatSortable, OnDestroy, OnInit {
  faSort = faSort;
  faSortDown = faSortDown;
  faSortUp = faSortUp;

  private _disableClear: boolean;
  private readonly destroy$ = new Subject<void>();

  /** The direction the arrow should be facing according to the current state. */
  _arrowDirection: SortDirection = '';

  /**
   * ID of this sort header. If used within the context of a CdkColumnDef, this will default to
   * the column's name.
   */
  // tslint:disable-next-line: no-input-rename
  @Input('mat-sort-header') id: string;

  @Input() disabled: boolean;

  /** Sets the position of the arrow that displays when sorted. */
  @Input() arrowPosition: 'before' | 'after' = 'after';

  /** Overrides the sort start value of the containing MatSort for this MatSortable. */
  @Input() start: 'asc' | 'desc';

  /** Overrides the disable clear value of the containing MatSort for this MatSortable. */
  @Input()
  get disableClear(): boolean {
    return this._disableClear;
  }

  set disableClear(v) {
    this._disableClear = coerceBooleanProperty(v);
  }

  @HostBinding('attr.aria-sort') get ariaSort(): string {
    if (!this.isSorted()) {
      return null;
    }

    return this._sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  /** Triggers the sort on this sort header and removes the indicator hint. */
  @HostListener('click')
  handleClick(): void {
    if (this.isDisabled()) {
      return;
    }

    this._sort.sort(this);
  }

  constructor(
    public _intl: MatSortHeaderIntl,
    changeDetectorRef: ChangeDetectorRef,
    @Optional() public _sort: MatSort,
    @Inject('MAT_SORT_HEADER_COLUMN_DEF')
    @Optional()
    public _columnDef: CdkColumnDef
  ) {
    // Note that we use a string token for the `_columnDef`, because the value is provided both by
    // `material/table` and `cdk/table` and we can't have the CDK depending on Material,
    // and we want to avoid having the sort header depending on the CDK table because
    // of this single reference.

    if (!_sort) {
      throw Error('need matSort on parent table');
    }

    merge(_sort.sortChange, _sort._stateChanges, _intl.changes)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.isSorted()) {
          this._updateArrowDirection();
        }

        changeDetectorRef.markForCheck();
      });
  }

  ngOnInit(): void {
    if (!this.id && this._columnDef) {
      this.id = this._columnDef.name;
    }

    // Initialize the direction of the arrow and set the view state to be immediately that state.
    this._updateArrowDirection();

    this._sort.register(this);
  }

  ngOnDestroy(): void {
    this._sort.deregister(this);

    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Whether this MatSortHeader is currently sorted in either ascending or descending order. */
  public isSorted(): boolean {
    return (
      this._sort.active === this.id &&
      (this._sort.direction === 'asc' || this._sort.direction === 'desc')
    );
  }

  public isDisabled(): boolean {
    return this._sort.disabled && this.disabled;
  }

  private _updateArrowDirection(): void {
    this._arrowDirection = this.isSorted() ? this._sort.direction : this.start || this._sort.start;
  }
}
