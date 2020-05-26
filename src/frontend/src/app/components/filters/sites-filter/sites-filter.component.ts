import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';

@Component({
  selector: 'app-sites-filter',
  template: `<app-filter heading="Sites" [filters]="filtersService.sites"></app-filter>`,
  styles: [],
})
export class SitesFilterComponent {
  constructor(public filtersService: FiltersService) {}
}
