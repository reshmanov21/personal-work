import { Injectable } from '@angular/core';
import { ReplaySubject, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SpektrumService {
  private _spektrumOpen = false;
  private setSpektrum = new BehaviorSubject<boolean>(this._spektrumOpen);

  public readonly spektrumOpenStateChanged = this.setSpektrum.asObservable();

  public get spektrumOpen(): boolean {
    return this._spektrumOpen;
  }

  public openSpektrum(): void {
    if (this._spektrumOpen) {
      return;
    }

    this.toggleSpektrum();
  }

  public closeSpektrum(): void {
    if (!this._spektrumOpen) {
      return;
    }

    this.toggleSpektrum();
  }

  public toggleSpektrum(): void {
    this._spektrumOpen = !this._spektrumOpen;
    this.setSpektrum.next(this._spektrumOpen);
  }
}
