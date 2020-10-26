import { Component, Inject } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { shareReplay, tap } from 'rxjs/operators';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { DictionaryItem, FilterSystem } from 'src/app/models/filters-system';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-dictionary-item-edit',
  templateUrl: './dictionary-item-edit.component.html',
})
export class DictionaryItemEditComponent {
  public loadings = {};

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public item: DictionaryItem,
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private bottomSheetRef: MatBottomSheetRef
  ) {}

  touched(id: string, item: DictionaryItem): void {
    this.bottomSheetRef.disableClose = true;
    this.loadings[id] = this.filterSystem.updateDictionary([item]).pipe(
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      shareReplay(1),
      tap(() => (this.bottomSheetRef.disableClose = false))
    );
  }
}
