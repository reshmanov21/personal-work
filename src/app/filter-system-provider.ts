import { FilterSystem } from './models/filters-system';
import { InjectionToken, Provider } from '@angular/core';

// tslint:disable-next-line: variable-name
let __currentSystem: FilterSystem;

export const FILTER_SYSTEM = new InjectionToken<FilterSystem>('app.filtersystem', {
  factory: getCurrentSystem,
});

export function getCurrentSystem(): FilterSystem {
  return __currentSystem;
}

export function setCurrentSystem(filterSystem: FilterSystem): void {
  __currentSystem = filterSystem;
}

export const FilterSystemProvider: Provider = {
  provide: FILTER_SYSTEM,
  useFactory: getCurrentSystem,
};
