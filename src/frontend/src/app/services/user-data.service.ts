import { Injectable } from '@angular/core';
import { Observable, ReplaySubject, Subject } from 'rxjs';
import { UserData } from '../models/user-data';
import { HttpClient } from '@angular/common/http';
import { switchMap, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class UserDataService {
  private _currentUserData$ = new ReplaySubject<UserData>();
  private _interactionUpdate$ = new Subject<string[]>();

  public get currentSession(): Observable<UserData> {
    return this._currentUserData$.asObservable();
  }

  constructor(private http: HttpClient) {
    this._interactionUpdate$
      .pipe(
        switchMap((columns) =>
          this._currentUserData$.pipe(
            take(1),
            switchMap((data) => {
              data.interactionColumns = columns;

              return this.http.put<UserData>('fn_put_session_data', data);
            })
          )
        )
      )
      .subscribe((data) => this._currentUserData$.next(data));
  }

  public setUserData(userData: UserData): void {
    this._currentUserData$.next(userData);
  }

  public updateInteractionColumns(columns: string[]): void {
    this._interactionUpdate$.next(columns);
  }
}
