import { Injectable } from '@angular/core';
import { ReplaySubject } from 'rxjs';
import { UserData } from '../models/user-data';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class UserDataService {
  private _currentUserData: UserData;
  private _currentUserData$ = new ReplaySubject<UserData>(1);

  public get currentUserData(): UserData {
    return this._currentUserData;
  }

  public interactionPage: number;

  public readonly currentSession$ = this._currentUserData$.asObservable();

  constructor(private http: HttpClient) {}

  public setUserData(userData: UserData): void {
    this._currentUserData = userData;
    this._currentUserData$.next(userData);
  }

  public updateUserData(userData?: Partial<UserData>): void {
    const newData = Object.assign(this.currentUserData, userData);

    this.http.put<UserData>('fn_put_session_data', newData).subscribe((data) => {
      this._currentUserData = data;
      this._currentUserData$.next(data);
    });
  }
}
