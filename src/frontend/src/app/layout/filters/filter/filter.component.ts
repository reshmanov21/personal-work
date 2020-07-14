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

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
})
export class FilterComponent implements AfterViewInit, OnDestroy {
  faTimes = faTimes;

  private _selectedValues: string[];

  @ViewChild(DropdownComponent)
  private dropdown: DropdownComponent;

  @Input()
  public heading: string;

  public get selectedValues(): string[] {
    return this._selectedValues ?? this.filters?.filter((x) => x.selected).map((x) => x.name) ?? [];
  }

  @Input()
  public set selectedValues(v: string[]) {
    this._selectedValues = v;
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
