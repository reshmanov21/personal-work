import {
  Component,
  ViewChild,
  Input,
  AfterViewInit,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';

import { FiltersService } from 'src/app/services/filters.service';
import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { Observable } from 'rxjs';

import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { Filter } from 'src/app/models/filters';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
})
export class FilterComponent implements AfterViewInit {
  faTimes = faTimes;

  @ViewChild(DropdownComponent)
  public dropdown: DropdownComponent;

  @Input()
  public hasPopup = true;

  @Input()
  public filter: Filter;

  @Input()
  public showNameHeading = true;

  @Input()
  public selectedValues: Observable<string[]>;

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

  constructor(public dictionary: DataDictionaryService, public filtersService: FiltersService) {}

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
    this.filtersService.updateFilters();
    this.filter.destroyComponentInstance();
  }

  public specify(): void {
    if (this.filter.isSpecified) {
      this.filter.isSpecified = undefined;
    } else {
      this.filter.isSpecified = true;
    }

    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }

  public unspecify(): void {
    if (this.filter.isSpecified === false) {
      this.filter.isSpecified = undefined;
    } else {
      this.filter.isSpecified = false;
    }

    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }
}
