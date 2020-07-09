import { Component, OnInit } from '@angular/core';
import { ChartService } from 'src/app/services/chart.service';
import { Observable } from 'rxjs';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';

@Component({
  selector: 'app-bookmarks',
  template: `
    <div class="p-4 bg-white shadow-lg">
      <label class="block mt-4">
        <span class="text-gray-700">Bookmarks</span>
        <select class="form-select mt-1 block w-full" [(ngModel)]="selectedBookmark">
          <option value="">Select a bookmark</option>
          <option *ngFor="let bookmark of bookmarks$ | async" [value]="bookmark">
            {{ bookmark }}
          </option>
        </select>
        <div class="flex mt-6">
          <label class="flex items-center">
            <input type="checkbox" class="form-checkbox" [(ngModel)]="copyDates" />
            <span class="ml-2">Copy dates</span>
          </label>
        </div>
      </label>
      <input class="form-input" [(ngModel)]="bookmarkName" />
      <button class="btn btn-sm" (click)="save()">Save bookmark</button>
    </div>
  `,
  styles: [],
})
export class BookmarksComponent implements OnInit {
  private _selectedBookmark = '';

  public bookmarks$: Observable<string[]>;

  public bookmarkName: string;
  public copyDates = true;

  public get selectedBookmark(): string {
    return this._selectedBookmark;
  }

  public set selectedBookmark(v: string) {
    this._selectedBookmark = v;

    if (v) {
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      this.chartService.getBookmark(v, this.copyDates).subscribe();
      this._bottomSheetRef.dismiss();
    }
  }

  constructor(
    private chartService: ChartService,
    private _bottomSheetRef: MatBottomSheetRef<BookmarksComponent>
  ) {}

  ngOnInit(): void {
    this.bookmarks$ = this.chartService.getBookmarks();
  }

  public save(): void {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.chartService.setBookmark(this.bookmarkName).subscribe();
  }
}
