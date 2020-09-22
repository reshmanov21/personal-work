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
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
})
export class FilterComponent implements SearchFilterComponentSpec, AfterViewInit {
  faTimes = faTimes;

  @ViewChild(DropdownComponent)
  private dropdown: DropdownComponent;

  @Input()
  public name: string;

  @Input()
  public showNameHeading = true;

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
  public specifiable = true;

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

  constructor(public dictionary: DataDictionaryService, public filtersService: FiltersService) {}

  clearFilters(): void {
    this.filters?.forEach((x) => (x.selected = false));
    delete this.filtersService.filterSpecificity[this.name];
  }

  ngAfterViewInit(): void {
    // if the specificity is not set, and there are no filters selected
    // then this filter was opened manually. Open it up.
    if (
      this.filtersService.filterSpecificity[this.name] === undefined &&
      this.filters &&
      !this.filters.some((x) => x.selected)
    ) {
      this.openPopup();
    }
  }

  public openPopup(): void {
    this.dropdown?.open();
  }

  public closePopup(): void {
    this.dropdown?.close();
  }

  public specify(): void {
    if (this.filtersService.filterSpecificity[this.name]) {
      delete this.filtersService.filterSpecificity[this.name];
    } else {
      this.filtersService.filterSpecificity[this.name] = true;
    }

    this.filtersService.updateFilters();
  }

  public unspecify(): void {
    if (this.filtersService.filterSpecificity[this.name] === false) {
      delete this.filtersService.filterSpecificity[this.name];
    } else {
      this.filtersService.filterSpecificity[this.name] = false;
    }

    this.filtersService.updateFilters();
  }
}
