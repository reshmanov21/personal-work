import {
  Component,
  ViewChild,
  Input,
  AfterViewInit,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';

import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { SearchFilterComponentSpec } from 'src/app/models/filter-component-spec';

@Component({
  selector: 'app-filter',
  template: `
    <button
      id="filterDateBar"
      blurOnClick
      #filterBar
      class="block h-full md:min-w-32 p-1 text-left md:border-l-2 border-blue-500 rounded-none cursor-pointer"
      (click)="filterPopup.open()"
    >
      <div class="text-2xs leading-3 text-blue-500 font-bold">
        {{ name }}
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
      <div class="w-screen md:w-auto mt-2 md:mx-2 p-4 relative bg-white shadow-lg md:rounded">
        <button
          class="z-10 absolute top-0 right-0 py-2 px-3 text-gray-600 md:text-gray-400 hover:text-gray-500 active:text-gray-600 text-xs"
          (click)="closePopup()"
        >
          <fa-icon [icon]="faTimes"></fa-icon>
        </button>
        <app-filter-list *ngIf="filters" [filters]="filters">
          <ng-content select="[filter-menu]"></ng-content>
        </app-filter-list>
        <ng-content></ng-content>
      </div>
    </app-dropdown>
  `,
})
export class FilterComponent implements SearchFilterComponentSpec, AfterViewInit {
  faTimes = faTimes;

  @ViewChild(DropdownComponent)
  private dropdown: DropdownComponent;

  @Input()
  public name: string;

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

  @HostListener('window:keydown', ['$event'])
  keyEvent(event: KeyboardEvent): void {
    if (this.dropdown.isOpen && (event.key === 'Esc' || event.key === 'Escape')) {
      this.closePopup();
    }
  }

  constructor(private filtersService: FiltersService) {}

  clearFilters(): void {
    this.filters?.forEach((x) => (x.selected = false));
  }

  ngAfterViewInit(): void {
    if (this.filters && !this.filters.some((x) => x.selected)) {
      this.openPopup();
    }
  }

  public openPopup(): void {
    this.dropdown?.open();
  }

  public closePopup(): void {
    this.dropdown?.close();
  }
}
