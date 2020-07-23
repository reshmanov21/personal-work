import { Component, OnInit } from '@angular/core';
import { TranscriptSearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { wordSearchTypes, searchPersonTypes } from 'src/app/models/word-search-types';

import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-transcript-queries-filter',
  template: `
    <div class="group flex" *ngIf="filtersService.transcriptQueries.length > 0">
      <app-filter heading="Transcript Queries" [selectedValues]="transcriptDisplay">
        <table class="table">
          <thead>
            <th class="mr-2">Query</th>
            <th class="mr-2">With</th>
            <th class="mr-2">By</th>
            <th></th>
          </thead>
          <tbody>
            <tr class="group" *ngFor="let query of filtersService.transcriptQueries">
              <td>{{ query.key }}</td>
              <td class="text-gray-600">
                {{ wordSearchTypes[query.wordSearchType] }}
              </td>
              <td class="text-gray-600">
                {{ searchPersonTypes[query.searchPersonType] }}
              </td>
              <td>
                <button
                  class="flex items-center justify-center w-6 invisible group-hover:visible text-sm text-gray-500"
                  (click)="removeTranscriptQuery(query)"
                >
                  <fa-icon [icon]="faTimes" [transform]="'scale-5'"></fa-icon>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </app-filter>
      <button
        class="px-2 outline-none flex items-center justify-center
md:invisible md:group-hover:visible text-gray-600 md:text-gray-400
hover:text-gray-500 active:text-gray-600 text-xs"
        (click)="clearTranscriptQueries()"
      >
        <fa-icon [icon]="faTimes" [fixedWidth]="true"></fa-icon>
      </button>
    </div>
  `,
  styles: [],
})
export class TranscriptQueriesFilterComponent {
  faTimes = faTimes;
  wordSearchTypes = wordSearchTypes;
  searchPersonTypes = searchPersonTypes;

  public readonly transcriptDisplay = this.filtersService
    .filterChanges$
    .pipe(
      map(() =>
        this.filtersService.transcriptQueries.map(
          (x) =>
            `${x.key} <sup class="text-xs text-indigo-500 rounded-sm">${x.searchPersonType[0]}</sup>`
        )
      )
    );

  constructor(public filtersService: FiltersService) {}

  public removeTranscriptQuery(query: TranscriptSearchFilter): void {
    const index = this.filtersService.transcriptQueries.indexOf(query);
    this.filtersService.transcriptQueries.splice(index, 1);
    this.filtersService.updateFilters();
  }

  public clearTranscriptQueries(): void {
    this.filtersService.transcriptQueries = [];
    this.filtersService.updateFilters();
  }
}
