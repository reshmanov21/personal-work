import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TranscriptQueriesFilterComponent } from './transcript-queries-filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { NEVER, Observable, Subject } from 'rxjs';
import { TranscriptSearchFilter } from 'src/app/models/search-filter';
import { cold } from 'jasmine-marbles';

describe('TranscriptQueriesFilterComponent', () => {
  let component: TranscriptQueriesFilterComponent;
  let fixture: ComponentFixture<TranscriptQueriesFilterComponent>;

  let filtersServiceMock: FiltersService;
  let filterChanges$: Subject<void>;

  beforeEach(async(() => {
    filterChanges$ = new Subject<void>();

    filtersServiceMock = {
      transcriptQueries: [],
      filterChanges$,
      updateFilters: () => filterChanges$.next(),
    } as any;

    TestBed.configureTestingModule({
      declarations: [TranscriptQueriesFilterComponent],
      providers: [{ provide: FiltersService, useValue: filtersServiceMock }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TranscriptQueriesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.transcriptDisplay).toBeTruthy();
  });

  describe('clearTranscriptQueries()', () => {
    it('should empty FiltersService.transcriptQueries array', () => {
      filtersServiceMock.transcriptQueries.push('' as any);
      component.clearTranscriptQueries();

      expect(filtersServiceMock.transcriptQueries.length).toEqual(0);
    });

    it('should call FiltersService.updateFilters()', () => {
      const spy = spyOn(filtersServiceMock, 'updateFilters');
      component.clearTranscriptQueries();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('removeTranscriptQuery()', () => {
    const transcriptQueryToRemove = new TranscriptSearchFilter('test', 'either', 'any');

    beforeEach(() => {
      filtersServiceMock.transcriptQueries = [
        transcriptQueryToRemove,
        new TranscriptSearchFilter('keepme', 'either', 'any'),
      ];
    });

    it('should remove the specified query', () => {
      component.removeTranscriptQuery(transcriptQueryToRemove);

      expect(filtersServiceMock.transcriptQueries.length).toEqual(1);
      expect(filtersServiceMock.transcriptQueries[1]).not.toEqual(transcriptQueryToRemove);
    });

    it('should call FiltersService.updateFilters()', () => {
      const spy = spyOn(filtersServiceMock, 'updateFilters');
      component.removeTranscriptQuery(transcriptQueryToRemove);

      expect(spy).toHaveBeenCalled();
    });
  });
});
