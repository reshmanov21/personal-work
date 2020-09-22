import { Component } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { QuerySearchJoin } from 'src/app/models/query-search-join';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { stripTranscriptText } from 'src/app/models/search-filter';

@Component({
  selector: 'app-transcript-queries-filter',
  template: `
    <div class="group flex h-full">
      <app-filter
        name="Transcript Queries"
        [showNameHeading]="false"
        [selectedValues]="transcriptDisplay"
        [specifiable]="false"
      >
        <h4 class="mb-2 text-gray-800 text-xs font-bold text-center">Agent Queries</h4>

        <app-tag-editor
          [parseInput]="stripTranscriptText"
          [ngModel]="filtersService.agentQueries"
          (ngModelChange)="filtersService.updateFilters()"
        ></app-tag-editor>

        <div class="header-line-through my-8">
          <mat-button-toggle-group
            class="toggle-group toggle-group-sm toggle-group-pill"
            aria-label="Fiscal Range"
            [ngModel]="filtersService.querySearchJoin"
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
          [ngModel]="filtersService.callerQueries"
          (ngModelChange)="filtersService.updateFilters()"
        ></app-tag-editor>
      </app-filter>
    </div>
  `,
  styles: [],
})
export class TranscriptQueriesFilterComponent {
  faTimes = faTimes;
  QuerySearchJoin = QuerySearchJoin;
  stripTranscriptText = stripTranscriptText;

  public readonly transcriptDisplay = this.filtersService.filterChanges$.pipe(
    map(() =>
      this.filtersService.agentQueries
        .map(
          (x) =>
            `${x.slice(0, 40)}${
              x.length < 40 ? '' : '...'
            } <sup class="text-xs text-indigo-500 rounded-sm">a</sup>`
        )
        .concat(
          this.filtersService.callerQueries.map(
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

  constructor(public filtersService: FiltersService) {}

  public setQuerySearchJoin(querySearchJoin: QuerySearchJoin): void {
    this.filtersService.querySearchJoin = querySearchJoin;

    if (
      this.filtersService.agentQueries.length > 0 &&
      this.filtersService.callerQueries.length > 0
    ) {
      this.filtersService.updateFilters();
    }
  }
}
