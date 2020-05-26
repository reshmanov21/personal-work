import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-agents-filter',
  template: `<app-filter heading="Agents" [filters]="filtersService.agents"></app-filter>`,
  styles: [],
})
export class AgentsFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
