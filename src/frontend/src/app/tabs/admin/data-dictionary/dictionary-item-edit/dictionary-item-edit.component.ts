import { Component, Inject } from '@angular/core';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { shareReplay, tap } from 'rxjs/operators';
import { DataDictionaryService, DictionaryItem } from 'src/app/services/data-dictionary.service';

@Component({
  selector: 'app-dictionary-item-edit',
  templateUrl: './dictionary-item-edit.component.html',
  styles: [],
})
export class DictionaryItemEditComponent {
  public loadings = {};

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public item: DictionaryItem,
    public dataDictionaryService: DataDictionaryService,
    private bottomSheetRef: MatBottomSheetRef
  ) {}

  touched(id: string, item: DictionaryItem): void {
    this.bottomSheetRef.disableClose = true;
    this.loadings[id] = this.dataDictionaryService.updateDictionary([item]).pipe(
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      shareReplay(1),
      tap(() => (this.bottomSheetRef.disableClose = false))
    );
  }
}
