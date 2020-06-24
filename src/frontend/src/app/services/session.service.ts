import { Injectable } from '@angular/core';
import { ReplaySubject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private _session: string;

  public get currentSession(): string {
    return this._session;
  }

  public setSession(session: string): void {
    this._session = session;
  }
}
