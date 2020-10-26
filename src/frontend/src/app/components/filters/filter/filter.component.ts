import {
  Component,
  ViewChild,
  Input,
  AfterViewInit,
  Output,
  EventEmitter,
  HostListener,
  Inject,
} from '@angular/core';

import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

import { Filter } from 'src/app/models/filters';
import { FilterSystem } from 'src/app/models/filters-system';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements AfterViewInit {
  faTimes = faTimes;

  @ViewChild(DropdownComponent)
  public dropdown: DropdownComponent;

  @Input()
  public hasPopup = true;

  @Input()
  public filter: Filter<any>;

  @Input()
  public showNameHeading = true;

  @Input()
  public selectedValues: string[];

  @Input()
  public collapseAfterXValues = 3;

  @Input()
  public clickIgnoreContainers: HTMLElement[];

  @Output()
  public openedStream = new EventEmitter();

  @Output()
  public closedStream = new EventEmitter();

  @HostListener('window:keydown', ['$event'])
  keyEvent(event: KeyboardEvent): void {
    if (this.dropdown?.isOpen && (event.key === 'Esc' || event.key === 'Escape')) {
      this.closePopup();
    }
  }

  constructor(@Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem) {}

  ngAfterViewInit(): void {
    // if the specificity is not set, and it's not meant to be visible
    // then this filter was opened manually. Open it up.
    if (!this.filter.shouldBeVisible) {
      this.openPopup();
    }
  }

  public openPopup(): void {
    this.dropdown?.open();
  }

  public closePopup(): void {
    this.dropdown?.close();
  }

  public removeFilter(): void {
    this.filter.reset();
    this.filterSystem.updateFilters();
    this.filter.destroyComponentInstance();
  }

  public specify(): void {
    if (this.filter.isSpecified) {
      this.filter.isSpecified = undefined;
    } else {
      this.filter.isSpecified = true;
    }

    this.filterSystem.markChanged();
    this.filterSystem.updateFilters();
  }

  public unspecify(): void {
    if (this.filter.isSpecified === false) {
      this.filter.isSpecified = undefined;
    } else {
      this.filter.isSpecified = false;
    }

    this.filterSystem.markChanged();
    this.filterSystem.updateFilters();
  }
}
