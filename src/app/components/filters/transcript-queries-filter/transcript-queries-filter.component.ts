import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { QuerySearchJoin } from 'src/app/models/query-search-join';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map, takeUntil } from 'rxjs/operators';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { stripTranscriptText } from 'src/app/models/value-list-item';
import { FilterComponentSpec, TranscriptFilter } from 'src/app/models/filters';
import { FilterComponent } from '../filter/filter.component';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-transcript-queries-filter',
  template: `
    <div class="group flex h-full">
      <app-filter [filter]="filter" [showNameHeading]="false" [selectedValues]="transcriptDisplay">
        <div class="flex justify-end mb-1">
          <button class="text-blue-500" (click)="reset()">Reset</button>
        </div>

        <div selectedValues></div>
        <h4 class="mb-2 text-gray-800 text-xs font-bold text-center">Agent Queries</h4>

        <app-tag-editor
          [parseInput]="stripTranscriptText"
          [ngModel]="filter.agentQueries"
          (ngModelChange)="tagsUpdated()"
        ></app-tag-editor>

        <div class="header-line-through my-8">
          <mat-button-toggle-group
            class="toggle-group toggle-group-sm toggle-group-pill"
            aria-label="Fiscal Range"
            [ngModel]="filter.querySearchJoin"
            (ngModelChange)="setQuerySearchJoin($event)"
          >
            <mat-button-toggle
              class="toggle-group-element"
              [value]="QuerySearchJoin.and"
              [disableRipple]="true"
            >
              and
            </mat-button-toggle>
            <mat-button-toggle
              class="toggle-group-element"
              [value]="QuerySearchJoin.or"
              [disableRipple]="true"
            >
              or
            </mat-button-toggle>
          </mat-button-toggle-group>
        </div>

        <h4 class="mb-2 text-gray-800 text-xs font-bold text-center">Caller Queries</h4>

        <app-tag-editor
          [parseInput]="stripTranscriptText"
          [ngModel]="filter.callerQueries"
          (ngModelChange)="tagsUpdated()"
        ></app-tag-editor>
      </app-filter>
    </div>
  `,
  styles: [],
})
export class TranscriptQueriesFilterComponent<Names extends string>
  implements FilterComponentSpec<Names, TranscriptFilter<Names>>, OnInit, OnDestroy {
  faTimes = faTimes;
  QuerySearchJoin = QuerySearchJoin;
  stripTranscriptText = stripTranscriptText;

  private destroy$ = new Subject<void>();

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  @Input()
  public filter: TranscriptFilter<Names>;

  public transcriptDisplay: string[];

  public readonly transcriptForm = new FormGroup({
    transcriptSearchType: new FormControl('agent'),
    transcript: new FormControl('', [Validators.required]),
  });

  constructor(private readonly filterSystem: InteractionFilterSystemService) {}

  ngOnInit(): void {
    this.filterSystem.filtersUpdated$
      .pipe(
        map(() =>
          this.filter.agentQueries
            .map(
              (x) =>
                `${x.slice(0, 40)}${
                  x.length < 40 ? '' : '...'
                } <sup class="text-xs text-indigo-500 rounded-sm">a</sup>`
            )
            .concat(
              this.filter.callerQueries.map(
                (x) =>
                  `${x.slice(0, 40)}${
                    x.length < 40 ? '' : '...'
                  } <sup class="text-xs text-indigo-500 rounded-sm">c</sup>`
              )
            )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((display) => (this.transcriptDisplay = display));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public setQuerySearchJoin(querySearchJoin: QuerySearchJoin): void {
    this.filter.querySearchJoin = querySearchJoin;

    if (this.filter.agentQueries.length > 0 && this.filter.callerQueries.length > 0) {
      this.filterSystem.markChanged();
      this.filterSystem.updateFilters();
    }
  }

  public tagsUpdated(): void {
    this.filterSystem.markChanged();
    this.filterSystem.updateFilters();
  }

  public reset(): void {
    this.filter.reset();
    this.filterSystem.updateFilters();
  }
}
