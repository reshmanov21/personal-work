import { Injectable, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CodeframeRule } from '../models/codeframe-rule';
import { Observable, Subject, ReplaySubject, from } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';
import { TestSet } from '../models/test-set';
import { CodeframeTest } from '../models/codeframe-test';
import { CodeframeUpdate } from '../models/codeframe-update';
import { onlyUnique } from '../models/only-unique';

@Injectable({
  providedIn: 'root',
})
export class CodeframesService {
  private _selected$ = new Subject<CodeframeRule>();
  private _codeframes$ = new ReplaySubject<CodeframeRule[]>();
  private _testSets$ = new ReplaySubject<TestSet[]>();

  public readonly codeframeSelected$ = this._selected$.asObservable();
  public readonly codeframes$ = this._codeframes$.asObservable();
  public readonly testSets$ = this._testSets$.asObservable();

  public readonly tier1List$ = this._codeframes$.pipe(
    map((codeframes) => codeframes.map((x) => x.category_rule_tier1).filter(onlyUnique))
  );

  public readonly tier2List$ = this._codeframes$.pipe(
    map((codeframes) => codeframes.map((x) => x.category_rule_tier2).filter(onlyUnique))
  );

  public readonly tier3List$ = this._codeframes$.pipe(
    map((codeframes) => codeframes.map((x) => x.category_rule_tier3).filter(onlyUnique))
  );

  constructor(private http: HttpClient) {
    http
      .get<CodeframeRule[]>('codeframe/fetch')
      .pipe(map((codeframes) => codeframes.filter((frame) => frame.category_rule_num !== '')))
      .subscribe((result) => {
        this._codeframes$.next(result);
        this._codeframes$.complete();
      });

    http
      .get<{ test_sets: TestSet[] }>('codeframe/list')
      .pipe(map((testSets) => testSets.test_sets))
      .subscribe((testSets) => {
        this._testSets$.next(testSets);
        this._testSets$.complete();
      });
  }

  public selectCodeframe(rule: CodeframeRule): void {
    this._selected$.next(rule);
  }

  public tier2Filter(tier1Changed: Observable<string>): Observable<string[]> {
    return this._codeframes$.pipe(
      switchMap((codeframes) =>
        tier1Changed.pipe(
          map((tier1) =>
            codeframes
              .filter((x) => x.category_rule_tier1 === tier1 || !tier1)
              .map((x) => x.category_rule_tier2)
              .filter(onlyUnique)
          )
        )
      )
    );
  }

  public tier3Filter(
    tier1Or2Changed: Observable<{ tier1: string; tier2: string }>
  ): Observable<string[]> {
    return this._codeframes$.pipe(
      switchMap((codeframes) =>
        tier1Or2Changed.pipe(
          map((tiers) =>
            codeframes
              .filter(
                (x) =>
                  (x.category_rule_tier1 === tiers.tier1 || !tiers.tier1) &&
                  (x.category_rule_tier2 === tiers.tier2 || !tiers.tier2)
              )
              .map((x) => x.category_rule_tier3)
              .filter(onlyUnique)
          )
        )
      )
    );
  }

  public runTest(testData: CodeframeTest): Observable<number> {
    return this.http.post('codeframe/test', testData).pipe(map((result) => +result));
  }

  public getUpdate(id: number): Observable<CodeframeUpdate> {
    return this.http.get<CodeframeUpdate>(`codeframe/test/${id}`);
  }

  public cancelTest(id: number): Observable<number> {
    return this.http.delete(`codeframe/test/${id}`).pipe(map((result) => +result));
  }
}
