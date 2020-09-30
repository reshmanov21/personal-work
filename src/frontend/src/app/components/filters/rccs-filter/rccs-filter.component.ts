import { Component, Input, ViewChild } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

import { faCheck, faSlidersH, faCircle } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';

import { FilterComponent } from '../filter/filter.component';
import { FilterComponentSpec, RccFilter } from 'src/app/models/filters';

@Component({
  selector: 'app-rccs-filter',
  template: `
    <app-value-list-filter [filter]="filter" [selectedValues]="rccsDisplay">
      <button
        filter-menu
        #rccDropdownButton
        class="p-1 text-blue-500 hover:text-blue-700 focus:text-blue-700 outline-none"
        [ngClass]="{
          'text-blue-700': rccDropdown.isOpen
        }"
        type="button"
        aria-controls="rccDropdown"
        (click)="rccDropdown.open()"
      >
        <fa-icon [icon]="faSlidersH" [fixedWidth]="true"></fa-icon>
      </button>
      <app-dropdown #rccDropdown [connectedTo]="rccDropdownButton">
        <ul menu class="menu" role="menu">
          <li class="py-1 px-4 text-gray-600" role="heading">Visibility...</li>
          <li role="menuitemcheckbox">
            <button
              blurOnClick
              class="menu-item"
              [class.text-blue-500]="filter.rccRequired"
              (click)="toggleRequired()"
            >
              <fa-icon
                class="mr-2"
                *ngIf="filter.rccRequired"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="!filter.rccRequired"
                [icon]="faCircle"
                [fixedWidth]="true"
                [transform]="'shrink-12'"
              ></fa-icon>
              Required
            </button>
          </li>
          <li role="menuitemcheckbox">
            <button
              blurOnClick
              class="menu-item"
              [class.text-blue-500]="filter.rccPresent"
              (click)="togglePresent()"
            >
              <fa-icon
                class="mr-2"
                *ngIf="filter.rccPresent"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="!filter.rccPresent"
                [icon]="faCircle"
                [fixedWidth]="true"
                [transform]="'shrink-12'"
              ></fa-icon>
              Present
            </button>
          </li>
          <li class="mt-4 py-1 px-4 text-gray-600" role="heading">Hit...</li>
          <li role="menuitemcheckbox">
            <button
              blurOnClick
              class="menu-item"
              [class.text-blue-500]="filter.rccHit"
              (click)="toggleHit()"
            >
              <fa-icon
                class="mr-2"
                *ngIf="filter.rccHit"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="!filter.rccHit"
                [icon]="faCircle"
                [fixedWidth]="true"
                [transform]="'shrink-12'"
              ></fa-icon>
              Hit
            </button>
          </li>
          <li role="menuitemcheckbox">
            <button
              blurOnClick
              class="menu-item"
              [class.text-blue-500]="filter.rccHit === false"
              (click)="toggleMiss()"
            >
              <fa-icon
                class="mr-2"
                *ngIf="filter.rccHit === false"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="filter.rccHit === undefined || filter.rccHit"
                [icon]="faCircle"
                [fixedWidth]="true"
                [transform]="'shrink-12'"
              ></fa-icon>
              Miss
            </button>
          </li>
        </ul>
      </app-dropdown>
    </app-value-list-filter>
  `,
  styles: [],
})
export class RccsFilterComponent implements FilterComponentSpec<RccFilter> {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: RccFilter;

  public readonly rccsDisplay = this.filtersService.filterChanges$.pipe(
    map(() => {
      const extras: string[] = [];

      if (this.filter.rccRequired) {
        extras.push('<span title="RCC Required">R</span>');
      }

      if (this.filter.rccPresent) {
        extras.push('<span title="RCC Present">P</span>');
      }

      if (this.filter.rccHit !== undefined) {
        if (this.filter.rccHit) {
          extras.push('<span title="RCC Hit">H</span>');
        } else {
          extras.push('<span title="RCC Miss">M</span>');
        }
      }

      const extraHtml = `<span class="mr-1 text-indigo-500">${extras.join(', ')}</span>`;
      const selected = this.filter.list.filter((x) => x.selected).map((x) => x.name);

      if (this.filter.isSpecified === undefined && selected.length === 0) {
        selected.push('<span class="font-normal text-gray-500">Nothing selected</span>');
      }

      if (extras.length > 0) {
        selected[0] = extraHtml + selected[0];
      }

      return selected;
    })
  );

  constructor(public filtersService: FiltersService) {}

  public toggleRequired(): void {
    this.filter.rccRequired = !this.filter.rccRequired;
    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }

  public togglePresent(): void {
    this.filter.rccPresent = !this.filter.rccPresent;
    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }

  public toggleHit(): void {
    this.filter.rccHit = this.filter.rccHit !== true ? true : undefined;
    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }

  public toggleMiss(): void {
    this.filter.rccHit = this.filter.rccHit !== false ? false : undefined;
    this.filtersService.updateFilters();
    this.filtersService.updateFilters();
  }
}
