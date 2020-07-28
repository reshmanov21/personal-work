import {
  Component,
  ViewChild,
  Input,
  AfterViewInit,
  OnDestroy,
  Output,
  EventEmitter,
} from '@angular/core';

import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-filter',
  template: `
    <button
      blur
      #filterBar
      class="block h-full md:min-w-32 p-1 text-left md:border-l-2 border-blue-500 rounded-none cursor-pointer"
      (click)="filterPopup.open()"
    >
      <div class="text-2xs leading-3 text-blue-500 font-bold">
        {{ heading }}
      </div>
      <div class="whitespace-no-wrap text-xs font-highlight font-bold">
        <ng-container
          *ngFor="
            let value of selectedFilterNames | async;
            let i = index;
            let first = first;
            let last = last
          "
        >
          <span *ngIf="first && last" [innerHTML]="value"></span>
          <span
            *ngIf="!(first && last) && i < collapseAfterXValues"
            [innerHTML]="
              i < collapseAfterXValues - 1 && i !== (selectedFilterNames | async)?.length - 1
                ? value + ', '
                : value
            "
          >
          </span>
        </ng-container>
        <span
          *ngIf="(selectedFilterNames | async)?.length > collapseAfterXValues"
          class="opacity-75 text-xs"
        >
          (+{{ (selectedFilterNames | async)?.length - collapseAfterXValues }}
          {{ (selectedFilterNames | async)?.length === 2 ? 'other' : 'others' }})
        </span>
        <span *ngIf="(selectedFilterNames | async)?.length === 0" class="font-normal text-gray-500">
          Nothing selected
        </span>
      </div>
    </button>

    <app-dropdown
      #filterPopup
      [closeDropdownOnClick]="false"
      [backdrop]="true"
      [connectedTo]="filterBar"
      [placement]="'left'"
      [clickIgnoreContainers]="clickIgnoreContainers"
      (openedStream)="openedStream.emit()"
      (closedStream)="closedStream.emit()"
    >
      <div class="w-screen md:w-auto mt-2 md:mx-2 p-4 bg-white shadow-lg md:rounded">
        <app-filter-list *ngIf="filters" [filters]="filters">
          <ng-content select="[filter-menu]"></ng-content>
        </app-filter-list>
        <ng-content></ng-content>
      </div>
    </app-dropdown>
  `,
})
export class FilterComponent implements AfterViewInit, OnDestroy {
  faTimes = faTimes;

  @ViewChild(DropdownComponent)
  private dropdown: DropdownComponent;

  @Input()
  public heading: string;

  public selectedFilterNames = this.filtersService.filterChanges$.pipe(
    map(() => this.filters?.filter((x) => x.selected).map((x) => x.name))
  );

  @Input()
  public set selectedValues(v: Observable<string[]>) {
    this.selectedFilterNames = v;
  }

  @Input()
  public collapseAfterXValues = 3;

  @Input()
  public filters: SearchFilter[];

  @Input()
  public clickIgnoreContainers: HTMLElement[];

  @Output()
  public openedStream = new EventEmitter();

  @Output()
  public closedStream = new EventEmitter();

  constructor(private filtersService: FiltersService) {}

  ngAfterViewInit(): void {
    if (this.filters && !this.filters.some((x) => x.selected)) {
      this.openPopup();
    }
  }

  ngOnDestroy(): void {
    if (this.filters && this.filters.some((x) => x.selected)) {
      this.filters.forEach((x) => (x.selected = false));
      this.filtersService.updateFilters();
    }
  }

  public openPopup(): void {
    this.dropdown?.open();
  }
}
