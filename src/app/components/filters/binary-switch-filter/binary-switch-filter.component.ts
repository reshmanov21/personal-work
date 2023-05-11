import { Component, ViewChild, Input, OnInit, Inject, OnDestroy } from '@angular/core';

import { FilterComponent } from '../filter/filter.component';
import { BinarySwitchFilter, FilterComponentSpec } from 'src/app/models/filters';
import { faToggleOff, faToggleOn } from '@fortawesome/free-solid-svg-icons';
import { FilterSystem } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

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
export class BinarySwitchFilterComponent<Names extends string>
  implements FilterComponentSpec<Names, BinarySwitchFilter<Names>>, OnInit, OnDestroy {
  faToggleOff = faToggleOff;
  faToggleOn = faToggleOn;

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: BinarySwitchFilter<Names>;

  constructor(@Inject(FILTER_SYSTEM) private readonly filterSystem: FilterSystem<Names>) {}

  ngOnInit(): void {
    if (this.filter.value == null) {
      this.setValue(true);
    }
  }

  ngOnDestroy(): void {
    this.setValue(null);
  }

  public setValue(value: boolean): void {
    if (this.filter.value !== value) {
      this.filter.value = value;
      this.filterSystem.markChanged();
      this.filterSystem.updateFilters();
    }
  }
}
