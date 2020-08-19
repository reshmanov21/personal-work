import { Component, OnInit, ViewChild, ElementRef, HostListener, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';

import {
  faSearch,
  faCheck,
  faSlidersH,
  faCircle,
  faTimes,
} from '@fortawesome/free-solid-svg-icons';

import { SearchFilterCategory } from 'src/app/models/search-filter-category';
import { TranscriptSearchFilter, SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { SearchPersonType, WordSearchType } from 'src/app/services/filter-update.type';
import { wordSearchTypes, searchPersonTypes } from 'src/app/models/word-search-types';

import { Subject, combineLatest } from 'rxjs';
import { map, debounceTime, tap, filter, takeUntil } from 'rxjs/operators';

import Fuse from 'fuse.js';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';

@Component({
  selector: 'app-spotlight',
  templateUrl: './spotlight.component.html',
  styleUrls: ['./spotlight.component.scss'],
})
export class SpotlightComponent implements OnInit, OnDestroy {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;
  faTimes = faTimes;
  faSearch = faSearch;
  wordSearchTypes = wordSearchTypes;
  searchPersonTypes = searchPersonTypes;

  private readonly destroy$ = new Subject<void>();

  @ViewChild('searchInput')
  private searchInputElement: ElementRef<HTMLInputElement>;

  public selectedSearchPersonType: SearchPersonType = 'agent';
  public selectedWordSearchType: WordSearchType = 'any';

  public globalFilterSearchForm: FormGroup;
  public filteredResults: SearchFilterCategory[] = [];

  public spotlightVisible = false;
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
      !this.spotlightVisible &&
      event.getModifierState('Control') &&
      (event.code === 'Space' || event.key === ' ')
    ) {
      this.showSpotlight();
      event.stopPropagation();
    } else if (this.spotlightVisible && (event.key === 'Esc' || event.key === 'Escape')) {
      this.hideSpotlight();
      event.stopPropagation();
    }
  }

  constructor(_formBuilder: FormBuilder, public filtersService: FiltersService, public dictionary: DataDictionaryService) {
    this.globalFilterSearchForm = _formBuilder.group({
      search: '',
    });
  }

  ngOnInit(): void {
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

  public toggleSpotlight(): void {
    if (this.spotlightVisible) {
      this.hideSpotlight();
    } else {
      this.showSpotlight();
    }
  }

  private showSpotlight(): void {
    this.spotlightVisible = true;

    setTimeout(() => {
      this.searchInputElement?.nativeElement.focus();
    });
  }

  private hideSpotlight(): void {
    this.spotlightVisible = false;
    this.searchValue = '';
    this.selectedWordSearchType = 'any';
    this.selectedSearchPersonType = 'agent';
  }

  // tslint:disable-next-line: no-shadowed-variable
  public updateFilters(filter: SearchFilter): void {
    filter.selected = !filter.selected;
    this.filtersService.updateFilters();
  }

  public addTranscriptQuery(): void {
    this.filtersService.transcriptQueries.push(
      new TranscriptSearchFilter(
        this.searchValue,
        this.selectedSearchPersonType,
        this.selectedWordSearchType
      )
    );

    this.filtersService.updateFilters();
    this.hideSpotlight();
  }
}
