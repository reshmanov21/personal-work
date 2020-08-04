import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FiltersService } from './filters.service';
import { ReplaySubject, Observable } from 'rxjs';
import { tap, map } from 'rxjs/operators';

interface BookmarkSuccessResult {
  fn_get_bookmark: string;
}

interface BookmarkError {
  Bookmark_Api_Error: string;
}

interface SetBookmarkResult {
  fn_set_bookmark: string | 'Success';
}

export function isBookmarkError(object: any): object is BookmarkError {
  return 'Bookmark_Api_Error' in object;
}

@Injectable({
  providedIn: 'root',
})
export class BookmarksService {
  public _bookmarks$ = new ReplaySubject<string[]>(1);

  public readonly bookmarks$ = this._bookmarks$.asObservable();

  constructor(private http: HttpClient, private filtersService: FiltersService) {
    this.loadBookmarks();
  }

  public getBookmark(
    bookmark: string,
    copyDates: boolean
  ): Observable<BookmarkSuccessResult | BookmarkError> {
    return this.http
      .get<BookmarkSuccessResult | BookmarkError>('fn_get_bookmark', {
        params: { bookmark, copyDates: copyDates.toString() },
      })
      .pipe(tap(() => this.filtersService.reloadUserSessionFromBackend()));
  }

  public saveNewBookmark(bookmark: string): Observable<SetBookmarkResult> {
    return this.http
      .post<SetBookmarkResult>('fn_set_bookmark', undefined, { params: { bookmark } })
      .pipe(tap(() => this.loadBookmarks()));
  }

  public deleteBookmark(bookmark: string): Observable<void> {
    return this.http
      .delete<void>('fn_delete_bookmark', { params: { bookmark } })
      .pipe(tap(() => this.loadBookmarks()));
  }

  private loadBookmarks(): void {
    this.http
      .get<{ bookmark_name: string[] }>('fn_get_bookmark_list')
      .pipe(map((result) => result.bookmark_name))
      .subscribe((x) => this._bookmarks$.next(x || []));
  }
}
