import { Component, OnInit, ViewChild, ElementRef, HostListener, OnDestroy } from '@angular/core';
import {
  faCheck,
  faCircle,
  faSlidersH,
  faTimes,
  faSearch,
} from '@fortawesome/free-solid-svg-icons';
import { FormGroup, FormBuilder } from '@angular/forms';
import { SearchFilterCategory } from 'src/app/models/search-filter-category';
import { FiltersService } from 'src/app/services/filters.service';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { SearchFilter, stripTranscriptText } from 'src/app/models/search-filter';

import { Subject, combineLatest } from 'rxjs';
import { tap, map, filter, debounceTime, takeUntil } from 'rxjs/operators';

import Fuse from 'fuse.js';
import { SpektrumService } from 'src/app/services/spektrum.service';

@Component({
  selector: 'app-spektrum',
  templateUrl: './spektrum.component.html',
  styleUrls: ['./spektrum.component.scss'],
})
export class SpektrumComponent implements OnInit, OnDestroy {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;
  faTimes = faTimes;
  faSearch = faSearch;

  private readonly destroy$ = new Subject<void>();

  @ViewChild('searchInput')
  private searchInputElement: ElementRef<HTMLInputElement>;

  public readonly queryAgentTypes = ['Agent', 'Caller', 'Both'];

  public queryAgentType = this.queryAgentTypes[0];

  public globalFilterSearchForm: FormGroup;
  public filteredResults: SearchFilterCategory[] = [];

  public spotlightMaxResultsPerCategory = 20;
  public filtering = false;

  public get searchHasValue(): boolean {
    if (this.globalFilterSearchForm.get('search').value) {
      return true;
    }

    return false;
  }

  public get searchValue(): string {
    return this.globalFilterSearchForm.get('search').value;
  }

  public set searchValue(v: string) {
    this.globalFilterSearchForm.get('search').setValue(v);
  }

  @HostListener('window:keydown', ['$event'])
  keyEvent(event: KeyboardEvent): void {
    if (
      !this.spektrum.spektrumOpen &&
      event.getModifierState('Control') &&
      (event.code === 'Space' || event.key === ' ')
    ) {
      this.spektrum.openSpektrum();
      event.stopPropagation();
    } else if (this.spektrum.spektrumOpen && (event.key === 'Esc' || event.key === 'Escape')) {
      this.spektrum.closeSpektrum();
      event.stopPropagation();
    }
  }

  constructor(
    _formBuilder: FormBuilder,
    public filtersService: FiltersService,
    public dictionary: DataDictionaryService,
    public spektrum: SpektrumService
  ) {
    this.globalFilterSearchForm = _formBuilder.group({
      search: '',
    });
  }

  ngOnInit(): void {
    this.spektrum.spektrumOpenStateChanged
      .pipe(takeUntil(this.destroy$))
      .subscribe((shouldOpen) => {
        if (shouldOpen) {
          setTimeout(() => {
            this.searchInputElement?.nativeElement.focus();
          });
        } else {
          this.searchValue = '';
          this.queryAgentType = this.queryAgentTypes[0];
        }
      });

    combineLatest([
      this.globalFilterSearchForm.get('search')?.valueChanges,
      this.filtersService.filtersLoading$,
    ])
      .pipe(
        tap(() => (this.filtering = true)),
        map(([x, _]) => x),
        filter((x) => x !== ''),
        debounceTime(500),
        map((value) => {
          const allCategories = Object.keys(this.filtersService.filters).map((cat) => {
            return new SearchFilterCategory(cat, Object.values(this.filtersService.filters[cat]));
          });

          if (typeof value === 'string' && value !== '') {
            const cats = allCategories
              .map((cat) => {
                cat.filters = new Fuse(cat.filters, {
                  tokenize: true,
                  threshold: 0.2,
                  keys: ['name', 'value'],
                })
                  .search(value)
                  .map((x) => x.item);

                return cat;
              })
              .filter((cat) => cat.filters.length > 0);
            return cats;
          }

          return allCategories;
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((results) => {
        this.filteredResults = results;
        this.filtering = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // tslint:disable-next-line: no-shadowed-variable
  public updateFilters(filter: SearchFilter): void {
    filter.selected = !filter.selected;
    this.filtersService.updateFilters();
  }

  public addTranscriptQuery(): void {
    if (this.queryAgentType === 'Agent' || this.queryAgentType === 'Both') {
      this.filtersService.agentQueries.push(stripTranscriptText(this.searchValue));
    }

    if (this.queryAgentType === 'Caller' || this.queryAgentType === 'Both') {
      this.filtersService.callerQueries.push(stripTranscriptText(this.searchValue));
    }

    this.filtersService.updateFilters();
    this.spektrum.closeSpektrum();
  }
}
