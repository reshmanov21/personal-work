import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  HostListener,
  OnDestroy,
  Input,
  OnChanges,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import {
  faCheck,
  faCircle,
  faSlidersH,
  faTimes,
  faSearch,
} from '@fortawesome/free-solid-svg-icons';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
import { ValueListItem, stripTranscriptText } from 'src/app/models/value-list-item';

import { Subject, combineLatest } from 'rxjs';
import { tap, map, debounceTime, takeUntil } from 'rxjs/operators';

import { SpektrumService } from 'src/app/services/spektrum.service';
import { TranscriptFilter, ValueListFilter } from 'src/app/models/filters';
import { FilterSystem } from 'src/app/models/filters-system';

@Component({
  selector: 'app-spektrum',
  templateUrl: './spektrum.component.html',
  styleUrls: ['./spektrum.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpektrumComponent implements OnInit, OnChanges, OnDestroy {
  faCheck = faCheck;
  faCircle = faCircle;
  faSlidersH = faSlidersH;
  faTimes = faTimes;
  faSearch = faSearch;

  private readonly destroy$ = new Subject<void>();

  @Input()
  public filterSystem: FilterSystem;

  @ViewChild('searchInput')
  private searchInputElement: ElementRef<HTMLInputElement>;

  public readonly queryAgentTypes = ['Agent', 'Caller', 'Both'];
  public readonly globalFilterSearchForm = new FormGroup({ search: new FormControl('') });

  public transcriptFilter: TranscriptFilter;
  public queryAgentType = this.queryAgentTypes[0];

  public valueListFilters: ValueListFilter<any>[] = [];

  public spektrumMaxResultsPerCategory = 20;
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

  constructor(public spektrum: SpektrumService, private cd: ChangeDetectorRef) {}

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
          this.filterSystem.updateFilters();
        }

        this.cd.markForCheck();
      });

    this.globalFilterSearchForm.valueChanges
      .pipe(
        tap(() => (this.filtering = true)),
        debounceTime(800),
        map((value) => value.search),
        takeUntil(this.destroy$)
      )
      .subscribe((value) => {
        this.valueListFilters.forEach((valueListFilter) => {
          valueListFilter.performSpektrumSearch(value);
        });

        this.filtering = false;
        this.cd.markForCheck();
      });
  }

  ngOnChanges(): void {
    this.transcriptFilter = this.filterSystem.filters.find(
      (x): x is TranscriptFilter => x instanceof TranscriptFilter
    );

    this.valueListFilters = this.filterSystem.filters.filter(
      (x) => x instanceof ValueListFilter
    ) as ValueListFilter<any>[];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public updateFilter(item: ValueListItem): void {
    item.selected = !item.selected;
    this.filterSystem.markChanged();
  }

  public addTranscriptQuery(): void {
    if (this.queryAgentType === 'Agent' || this.queryAgentType === 'Both') {
      this.transcriptFilter.agentQueries.push(stripTranscriptText(this.searchValue));
    }

    if (this.queryAgentType === 'Caller' || this.queryAgentType === 'Both') {
      this.transcriptFilter.callerQueries.push(stripTranscriptText(this.searchValue));
    }

    this.filterSystem.markChanged();
    this.spektrum.closeSpektrum();
  }

  public selected(filter: ValueListFilter<any>): number {
    return filter.list.filter((x) => x.selected).length;
  }

  public noResults(): boolean {
    return this.valueListFilters.every((x) => x.spektrumFilteredList?.length === 0);
  }
}
