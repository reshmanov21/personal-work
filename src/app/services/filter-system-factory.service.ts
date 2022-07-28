import { Injectable } from '@angular/core';
import { ReplaySubject } from 'rxjs';
import { FilterSystem } from '../models/filters-system';

@Injectable({
  providedIn: 'root',
})
export class FilterSystemFactoryService {
  private _systemChanged$ = new ReplaySubject<FilterSystem>(1);
  private _activeSystem: FilterSystem;

  public get activeSystem(): FilterSystem {
    return this._activeSystem;
  }

  public systemChanged$ = this._systemChanged$.asObservable();

  setActiveSystem(system: FilterSystem): void {
    this._activeSystem = system;
    this._systemChanged$.next(system);
  }
}
