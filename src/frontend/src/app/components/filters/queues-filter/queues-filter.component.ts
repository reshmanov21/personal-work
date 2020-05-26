import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-queues-filter',
  template: `<app-filter heading="Queues" [filters]="filtersService.queues"></app-filter>`,
  styles: [],
})
export class QueuesFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
