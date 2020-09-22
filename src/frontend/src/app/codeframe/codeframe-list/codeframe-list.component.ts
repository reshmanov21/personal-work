import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { CodeframesService } from '../services/codeframes.service';
import { CodeframeRule } from '../models/codeframe-rule';

import {
  faBoxOpen,
  faInfoCircle,
  faRuler,
  faGlobeAmericas,
  faHandPointLeft,
} from '@fortawesome/free-solid-svg-icons';
import { Observable, combineLatest, ReplaySubject } from 'rxjs';
import { map, startWith, switchMap, debounceTime, take } from 'rxjs/operators';
import { FormGroup, FormControl } from '@angular/forms';

import Fuse from 'fuse.js';

@Component({
  selector: 'app-codeframe-list',
  templateUrl: './codeframe-list.component.html',
  styles: [],
})
export class CodeframeListComponent {
  faBoxOpen = faBoxOpen;
  faInfoCircle = faInfoCircle;
  faRuler = faRuler;
  faGlobeAmericas = faGlobeAmericas;
  faHandPointLeft = faHandPointLeft;

  public pageSizes = [5, 10, 20, 50, 100, 200];

  public readonly tier2List$: Observable<string[]>;
  public readonly tier3List$: Observable<string[]>;

  public readonly pageUpdates$ = new ReplaySubject<number>();
  public pages = 1;

  public readonly codeframes$ = new ReplaySubject<CodeframeRule[]>();
  public readonly filterForm = new FormGroup({
    search: new FormControl(''),
    pageSize: new FormControl(this.pageSizes[2]),
    tier1: new FormControl(''),
    tier2: new FormControl(''),
    tier3: new FormControl(''),
  });

  constructor(public codeframesService: CodeframesService, route: ActivatedRoute, router: Router) {
    this.tier2List$ = codeframesService.tier2Filter(
      this.filterForm.valueChanges.pipe(
        startWith(this.filterForm.value),
        map((form) => form.tier1)
      )
    );

    this.tier3List$ = codeframesService.tier3Filter(
      this.filterForm.valueChanges.pipe(startWith(this.filterForm.value))
    );

    route.queryParamMap
      .pipe(
        take(2),
        switchMap((params) => {
          if (params.has('filters')) {
            try {
              this.filterForm.patchValue(JSON.parse(params.get('filters')));
            } catch (error) {
              console.warn('Failed to parse filter json', error);
            }
          }

          let initialPage: number;

          if (params.has('page')) {
            try {
              initialPage = +params.get('page');
            } catch (error) {
              console.warn('Failed to parse page param', error);
            }
          }

          return combineLatest([
            this.codeframesService.codeframes$,
            this.filterForm.valueChanges.pipe(startWith(this.filterForm.value)),
          ]).pipe(
            debounceTime(100),
            map(([codeframes, filters]) => {
              let filteredList = codeframes.filter(
                (x) =>
                  (x.category_rule_tier1 === filters.tier1 || !filters.tier1) &&
                  (x.category_rule_tier2 === filters.tier2 || !filters.tier2) &&
                  (x.category_rule_tier3 === filters.tier3 || !filters.tier3)
              );

              if (filters.search) {
                filteredList = new Fuse(filteredList, {
                  threshold: 0.2,
                  keys: [
                    'category_rule_rule',
                    'category_rule_precursor_rule',
                    'category_rule_global_rule',
                  ],
                })
                  .search(filters.search)
                  .map((x) => x.item);
              }

              this.pages = Math.ceil(filteredList.length / filters.pageSize);
              this.pageUpdates$.next(initialPage ?? 1);

              if (initialPage) {
                initialPage = undefined;
              }

              return filteredList;
            }),
            switchMap((codeframes) =>
              this.pageUpdates$.pipe(
                map((page) => {
                  page = Math.max(1, Math.min(this.pages, page));
                  const pageSize = this.filterForm.value.pageSize;
                  return codeframes.slice((page - 1) * pageSize, page * pageSize);
                })
              )
            ),
            debounceTime(50)
          );
        })
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe({
        next: (codeframes) => {
          this.codeframes$.next(codeframes);
        },
        complete: () => {
          this.codeframes$.complete();
        },
      });

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.filterForm.valueChanges.subscribe((filters) => {
      router.navigate([], {
        relativeTo: route,
        queryParams: { filters: JSON.stringify(filters) },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.pageUpdates$.subscribe((page) => {
      router.navigate([], {
        relativeTo: route,
        queryParams: { page },
        queryParamsHandling: 'merge',
      });
    });
  }

  public selectCodeframe(rule: CodeframeRule): void {
    this.codeframesService.selectCodeframe(rule);
  }

  public setPage(page: number): void {
    this.pageUpdates$.next(page);
  }

  public resetForm(): void {
    this.filterForm.reset(
      {
        search: '',
        page: 1,
        pageSize: this.pageSizes[2],
        tier1: '',
        tier2: '',
        tier3: '',
      },
      { emitEvent: true }
    );
  }
}
