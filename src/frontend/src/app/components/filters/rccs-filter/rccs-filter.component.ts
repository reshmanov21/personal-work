import { Component, OnDestroy, Input, ViewChild } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

import { faCheck, faSlidersH, faCircle } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component-spec';
import { FilterComponent } from '../filter/filter.component';
import { SearchFilter } from 'src/app/models/search-filter';
import { FilterNames } from 'src/app/services/data-dictionary.service';

@Component({
  selector: 'app-rccs-filter',
  template: `
    <app-filter [name]="name" [filters]="rccs" [selectedValues]="rccsDisplay">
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
        <ul menu id="searchOptionsDropdown" class="menu" role="menu">
          <li class="py-1 px-4 text-gray-600" role="heading">
            Visibility...
          </li>
          <li role="menuitemcheckbox">
            <button
              blurOnClick
              class="menu-item"
              [class.text-blue-500]="filtersService.rccRequired"
              (click)="
                filtersService.rccRequired = !filtersService.rccRequired;
                filtersService.updateFilters()
              "
            >
              <fa-icon
                class="mr-2"
                *ngIf="filtersService.rccRequired"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="!filtersService.rccRequired"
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
              [class.text-blue-500]="filtersService.rccPresent"
              (click)="
                filtersService.rccPresent = !filtersService.rccPresent;
                filtersService.updateFilters()
              "
            >
              <fa-icon
                class="mr-2"
                *ngIf="filtersService.rccPresent"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="!filtersService.rccPresent"
                [icon]="faCircle"
                [fixedWidth]="true"
                [transform]="'shrink-12'"
              ></fa-icon>
              Present
            </button>
          </li>
          <li class="mt-4 py-1 px-4 text-gray-600" role="heading">
            Hit...
          </li>
          <li role="menuitemcheckbox">
            <button
              blurOnClick
              class="menu-item"
              [class.text-blue-500]="filtersService.rccHit"
              (click)="
                filtersService.rccHit = filtersService.rccHit !== true ? true : undefined;
                filtersService.updateFilters()
              "
            >
              <fa-icon
                class="mr-2"
                *ngIf="filtersService.rccHit"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="!filtersService.rccHit"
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
              [class.text-blue-500]="filtersService.rccHit === false"
              (click)="
                filtersService.rccHit = filtersService.rccHit !== false ? false : undefined;
                filtersService.updateFilters()
              "
            >
              <fa-icon
                class="mr-2"
                *ngIf="filtersService.rccHit === false"
                [icon]="faCheck"
                [fixedWidth]="true"
              ></fa-icon>
              <fa-icon
                class="mr-2"
                *ngIf="filtersService.rccHit === undefined || filtersService.rccHit"
                [icon]="faCircle"
                [fixedWidth]="true"
                [transform]="'shrink-12'"
              ></fa-icon>
              Miss
            </button>
          </li>
        </ul>
      </app-dropdown>
    </app-filter>
  `,
  styles: [],
})
export class RccsFilterComponent implements BaseFilterComponentSpec {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;

  @ViewChild(FilterComponent)
  filterComponent: FilterComponent;

  public rccs: SearchFilter[] = [];

  @Input()
  public name: string;

  public readonly rccsDisplay = this.filtersService.filterChanges$.pipe(
    map(() => {
      const extras: string[] = [];

      if (this.filtersService.rccRequired) {
        extras.push('<span title="RCC Required">R</span>');
      }

      if (this.filtersService.rccPresent) {
        extras.push('<span title="RCC Present">P</span>');
      }

      if (this.filtersService.rccHit !== undefined) {
        if (this.filtersService.rccHit) {
          extras.push('<span title="RCC Hit">H</span>');
        } else {
          extras.push('<span title="RCC Miss">M</span>');
        }
      }

      const extraHtml = `<span class="mr-1 text-indigo-500">${extras.join(', ')}</span>`;
      const selected = this.rccs.filter((x) => x.selected).map((x) => x.name);

      if (selected.length === 0) {
        selected.push('<span class="font-normal text-gray-500">Nothing selected</span>');
      }

      if (extras.length > 0) {
        selected[0] = extraHtml + selected[0];
      }

      return selected;
    })
  );

  constructor(public filtersService: FiltersService) {
    this.rccs = Object.values(filtersService.filters[FilterNames.rcc_name]);
  }

  clearFilters(): void {
    if (
      !!this.filtersService.rccRequired ||
      !!this.filtersService.rccPresent ||
      !!this.filtersService.rccHit ||
      this.rccs.some((x) => x.selected)
    ) {
      this.filtersService.rccRequired = false;
      this.filtersService.rccPresent = false;
      this.filtersService.rccHit = undefined;
      this.rccs.forEach((x) => (x.selected = false));
    }
  }

  openPopup(): void {
    this.filterComponent?.openPopup();
  }
}
