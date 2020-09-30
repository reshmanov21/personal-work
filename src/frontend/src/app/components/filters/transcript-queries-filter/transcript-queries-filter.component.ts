import { Component, ViewChild } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { QuerySearchJoin } from 'src/app/models/query-search-join';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { stripTranscriptText } from 'src/app/models/value-list-item';
import { FilterComponentSpec, TranscriptFilter } from 'src/app/models/filters';
import { FilterComponent } from '../filter/filter.component';

@Component({
  selector: 'app-transcript-queries-filter',
  template: `
    <div class="group flex h-full">
      <app-filter [filter]="filter" [showNameHeading]="false" [selectedValues]="transcriptDisplay">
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
export class TranscriptQueriesFilterComponent implements FilterComponentSpec<TranscriptFilter> {
  faTimes = faTimes;
  QuerySearchJoin = QuerySearchJoin;
  stripTranscriptText = stripTranscriptText;

  @ViewChild(FilterComponent)
  public readonly filterComponent: FilterComponent;

  public filter: TranscriptFilter;

  public readonly transcriptDisplay = this.filtersService.filterChanges$.pipe(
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
    )
  );

  public readonly transcriptForm = new FormGroup({
    transcriptSearchType: new FormControl('agent'),
    transcript: new FormControl('', [Validators.required]),
  });

  constructor(public filtersService: FiltersService) {
    this.filter = filtersService.transcriptFilter;
  }

  public setQuerySearchJoin(querySearchJoin: QuerySearchJoin): void {
    this.filter.querySearchJoin = querySearchJoin;

    if (this.filter.agentQueries.length > 0 && this.filter.callerQueries.length > 0) {
      this.filtersService.markChanged();
      this.filtersService.updateFilters();
    }
  }

  public tagsUpdated(): void {
    this.filtersService.markChanged();
    this.filtersService.updateFilters();
  }
}
