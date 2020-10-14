import { Component, OnInit, ViewChild, ElementRef, HostListener, OnDestroy } from '@angular/core';
import {
  faCheck,
  faCircle,
  faSlidersH,
  faTimes,
  faSearch,
} from '@fortawesome/free-solid-svg-icons';
import { FormGroup, FormBuilder } from '@angular/forms';
import { FiltersService } from 'src/app/services/filters.service';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { ValueListItem, stripTranscriptText } from 'src/app/models/value-list-item';

import { Subject, combineLatest } from 'rxjs';
import { tap, map, debounceTime, takeUntil } from 'rxjs/operators';

import { SpektrumService } from 'src/app/services/spektrum.service';
import { ValueListFilter } from 'src/app/models/filters';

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
  public valueListFilters: ValueListFilter[] = [];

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
      event.getModifierState &&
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
          this.filtersService.updateFilters();
        }
      });

    combineLatest([
      this.globalFilterSearchForm.get('search')?.valueChanges,
      this.filtersService.filtersLoading$.pipe(
        tap((loading) => {
          if (!loading) {
            this.valueListFilters = this.filtersService.filters.filter(
              (x) => x instanceof ValueListFilter
            ) as ValueListFilter[];
          }
        })
      ),
    ])
      .pipe(
        tap(() => (this.filtering = true)),
        map(([x, _]) => x),
        debounceTime(800),
        takeUntil(this.destroy$)
      )
      .subscribe((value) => {
        for (const valueListFilter of this.valueListFilters) {
          valueListFilter.performSpektrumSearch(value);
        }

        this.filtering = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public updateFilter(item: ValueListItem): void {
    item.selected = !item.selected;
    this.filtersService.markChanged();
  }

  public addTranscriptQuery(): void {
    if (this.queryAgentType === 'Agent' || this.queryAgentType === 'Both') {
      this.filtersService.transcriptFilter.agentQueries.push(stripTranscriptText(this.searchValue));
    }

    if (this.queryAgentType === 'Caller' || this.queryAgentType === 'Both') {
      this.filtersService.transcriptFilter.callerQueries.push(
        stripTranscriptText(this.searchValue)
      );
    }

    this.filtersService.markChanged();
    this.spektrum.closeSpektrum();
  }

  public selected(filter: ValueListFilter): number {
    return filter.list.filter((x) => x.selected).length;
  }

  public noResults(): boolean {
    return this.valueListFilters.every((x) => x.spektrumFilteredList?.length === 0);
  }
}
