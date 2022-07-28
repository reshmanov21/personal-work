import { Component, Inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { Observable } from 'rxjs';
import { shareReplay, tap } from 'rxjs/operators';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { loadingTap } from 'src/app/map-with-loading';
import { DictionaryItem, FilterSystem } from 'src/app/models/filters-system';
import { Loading } from 'src/app/models/loading';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-dictionary-item-edit',
  templateUrl: './dictionary-item-edit.component.html',
})
export class DictionaryItemEditComponent {
  public loadings = {};

  public form = new FormGroup({
    data_field_alias: new FormControl('', Validators.required),
    data_alias_singular: new FormControl('', Validators.required),
    data_field_description: new FormControl('', Validators.required),
    hidden: new FormControl(),
  });

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public readonly item: DictionaryItem,
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private readonly bottomSheetRef: MatBottomSheetRef
  ) {
    this.form.patchValue(item);
  }

  touched(id: string, item: DictionaryItem): void {
    this.bottomSheetRef.disableClose = true;
    this.loadings[id] = this.filterSystem.updateDictionary([item]).pipe(
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      shareReplay(1),
      tap(() => (this.bottomSheetRef.disableClose = false))
    );
  }

  public save(): Observable<Loading> {
    const item = {
      ...this.item,
      ...this.form.value,
    } as DictionaryItem;

    this.bottomSheetRef.disableClose = true;

    return this.filterSystem.updateDictionary([item]).pipe(
      loadingTap(() => {
        Object.assign(this.item, item);
        this.bottomSheetRef.dismiss();
      }),
      tap((result) => {
        this.bottomSheetRef.disableClose = result.loading;
      })
    );
  }
}
