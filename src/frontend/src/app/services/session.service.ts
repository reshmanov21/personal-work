import { Injectable } from '@angular/core';
import { ReplaySubject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private _currentSession = new ReplaySubject<string>();

  public get currentSession(): Observable<string> {
    return this._currentSession.pipe(take(1));
  }

  public setSession(session: string): void {
    this._currentSession.next(session);
  }
}
