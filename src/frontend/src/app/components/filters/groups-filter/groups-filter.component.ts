import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-groups-filter',
  template: `<app-filter heading="Groups" [filters]="filtersService.groups"></app-filter>`,
  styles: [],
})
export class GroupsFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
