import { Component, ViewChild, Input, OnInit } from '@angular/core';

import { FilterComponent } from '../filter/filter.component';
import { BinarySwitchFilter, FilterComponentSpec } from 'src/app/models/filters';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { FiltersService } from 'src/app/services/filters.service';
import { faToggleOff, faToggleOn } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-binary-switch-filter',
  template: `
    <app-filter [filter]="filter" [hasPopup]="false">
      <div selectedValues>
        <app-toggle
          class="pt-px"
          checkedBgColour="bg-green-300"
          [ngModel]="filter.value"
          (ngModelChange)="setValue($event)"
        ></app-toggle>
      </div>
    </app-filter>
  `,
  styles: [],
})
export class BinarySwitchFilterComponent
  implements FilterComponentSpec<BinarySwitchFilter>, OnInit {
  faToggleOff = faToggleOff;
  faToggleOn = faToggleOn;

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: BinarySwitchFilter;

  constructor(public dictionary: DataDictionaryService, private filtersService: FiltersService) {}

  ngOnInit(): void {
    this.setValue(true);
  }

  public setValue(value: boolean): void {
    if (this.filter.value !== value) {
      this.filter.value = value;
      this.filtersService.markChanged();
      this.filtersService.updateFilters();
    }
  }
}
