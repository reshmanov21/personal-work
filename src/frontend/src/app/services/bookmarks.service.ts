// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { FiltersService } from './filters.service';
// import { ReplaySubject, Observable, of } from 'rxjs';
// import { tap, map, switchMap, startWith } from 'rxjs/operators';
// import { Loadable, Loading } from '../models/loading';

// interface BookmarkSuccessResult {
//   fn_get_bookmark: string;
// }

// interface BookmarkError {
//   Bookmark_Api_Error: string;
// }

// interface SetBookmarkResult {
//   fn_set_bookmark: string | 'Success';
// }

// export function isBookmarkError(object: any): object is BookmarkError {
//   return 'Bookmark_Api_Error' in object;
// }

// @Injectable({
//   providedIn: 'root',
// })
// export class BookmarksService {
//   private _bookmarks$ = new ReplaySubject<Loadable<string[]>>(1);

//   public readonly bookmarks$ = this._bookmarks$.asObservable();

//   constructor(private http: HttpClient, private filtersService: FiltersService) {
//     this.loadBookmarks().subscribe();
//   }

//   public getBookmark(
//     bookmark: string,
//     copyDates: boolean
//   ): Observable<BookmarkSuccessResult | BookmarkError> {
//     return this.http
//       .get<BookmarkSuccessResult | BookmarkError>('fn_get_bookmark', {
//         params: { bookmark, copyDates: copyDates.toString() },
//       })
//       .pipe(tap(() => this.filtersService.reloadUserSessionFromBackend()));
//   }

//   public saveNewBookmark(bookmark: string): Observable<Loadable<string[]>> {
//     return this.http
//       .post<SetBookmarkResult | BookmarkError>('fn_set_bookmark', undefined, {
//         params: { bookmark },
//       })
//       .pipe(
//         map((result) => {
//           if (isBookmarkError(result)) {
//             return { loading: false, error: result.Bookmark_Api_Error } as Loading;
//           } else {
//             return { loading: false } as Loading;
//           }
//         }),
//         startWith({ loading: true } as Loading),
//         switchMap((x) => {
//           if (x.loading || x.error || x.warn) {
//             return of(x);
//           }

//           return this.loadBookmarks();
//         })
//       );
//   }

//   public deleteBookmark(bookmark: string): Observable<Loadable<string[]>> {
//     return this.http
//       .delete<void>('fn_delete_bookmark', { params: { bookmark } })
//       .pipe(switchMap(() => this.loadBookmarks()));
//   }

//   private loadBookmarks(): Observable<Loadable<string[]>> {
//     return this.http.get<{ bookmark_name: string[] }>('fn_get_bookmark_list').pipe(
//       map((result) => ({ loading: false, data: result.bookmark_name || [] })),
//       startWith({ loading: true }),
//       tap((x) => this._bookmarks$.next(x))
//     );
//   }
// }
