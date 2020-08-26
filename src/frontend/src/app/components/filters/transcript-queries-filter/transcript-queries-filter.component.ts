import { Component } from '@angular/core';
import { TranscriptSearchFilter, stripTranscriptText } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { TranscriptSearchTypeAlias } from 'src/app/models/transcript-search-types';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import { map } from 'rxjs/operators';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-transcript-queries-filter',
  template: `
    <div class="group flex h-full">
      <app-filter
        name="Transcript Queries"
        [selectedValues]="transcriptDisplay"
        [specifiable]="false"
      >
        <hr class="my-4" />
        <form class="mb-4 text-sm" (ngSubmit)="addTranscript()" [formGroup]="transcriptForm">
          <mat-button-toggle-group
            class="toggle-group mb-4"
            aria-label="Fiscal Range"
            formControlName="transcriptSearchType"
          >
            <mat-button-toggle
              *ngFor="let searchPersonType of transcriptSearchTypeAlias | keyvalue"
              class="toggle-group-element"
              [value]="searchPersonType.key"
              [disableRipple]="true"
            >
              {{ searchPersonType.value }}
            </mat-button-toggle>
          </mat-button-toggle-group>
          <div class="flex items-stretch justify-between">
            <input
              name="transcript"
              required
              autofocus="true"
              class="form-input p-2 min-w-64 flex-grow outline-none"
              placeholder="Add a query"
              [ngClass]="{
                'border-red-500 text-red-500': transcriptForm.dirty && !transcriptForm.valid
              }"
              formControlName="transcript"
            />
            <button class="ml-4 px-3 btn">Add</button>
          </div>
        </form>
        <hr class="my-4" />

        <button
          class="btn ml-auto mb-4 outline-none flex items-center justify-center text-xs"
          (click)="clearTranscriptQueries()"
          [disabled]="filtersService.transcriptQueries.length === 0"
        >
          Clear Filters
          <fa-icon class="ml-2" [icon]="faTimes" [fixedWidth]="true"></fa-icon>
        </button>

        <table class="table w-full">
          <thead>
            <th class="mr-2">Query</th>
            <th class="mr-2">By</th>
            <th></th>
          </thead>
          <tbody>
            <tr class="group" *ngFor="let query of filtersService.transcriptQueries">
              <td>{{ query.key }}</td>
              <td class="text-gray-600">
                {{ transcriptSearchTypeAlias[query.transcriptSearchType] }}
              </td>
              <td>
                <button
                  class="flex items-center justify-center w-6 invisible group-hover:visible text-sm text-gray-500"
                  (click)="removeTranscriptQuery(query, $event)"
                >
                  <fa-icon [icon]="faTimes" [transform]="'scale-5'"></fa-icon>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </app-filter>
    </div>
  `,
  styles: [],
})
export class TranscriptQueriesFilterComponent {
  faTimes = faTimes;
  transcriptSearchTypeAlias = TranscriptSearchTypeAlias;

  public readonly transcriptDisplay = this.filtersService.filterChanges$.pipe(
    map(() =>
      this.filtersService.transcriptQueries.map(
        (x) =>
          `${x.key.slice(0, 40)}${
            x.key.length < 40 ? '' : '...'
          } <sup class="text-xs text-indigo-500 rounded-sm">${x.transcriptSearchType[0]}</sup>`
      )
    )
  );

  public readonly transcriptForm = new FormGroup({
    transcriptSearchType: new FormControl('agent'),
    transcript: new FormControl('', [Validators.required]),
  });

  constructor(public filtersService: FiltersService) {}

  public addTranscript(): void {
    if (this.transcriptForm.valid) {
      this.filtersService.transcriptQueries.push(
        new TranscriptSearchFilter(
          stripTranscriptText(this.transcriptForm.value.transcript),
          this.transcriptForm.value.transcriptSearchType
        )
      );

      this.transcriptForm.reset({
        transcriptSearchType: 'agent',
        transcript: '',
      });

      this.filtersService.updateFilters();
    }
  }

  public removeTranscriptQuery(query: TranscriptSearchFilter, event: MouseEvent): void {
    const index = this.filtersService.transcriptQueries.indexOf(query);
    this.filtersService.transcriptQueries.splice(index, 1);
    this.filtersService.updateFilters();
    event.stopPropagation();
  }

  public clearTranscriptQueries(): void {
    this.filtersService.transcriptQueries = [];
    this.filtersService.updateFilters();
  }
}
