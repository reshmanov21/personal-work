import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TranscriptQueriesFilterComponent } from './transcript-queries-filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { NEVER } from 'rxjs';
import { TranscriptSearchFilter } from 'src/app/models/search-filter';

describe('TranscriptQueriesFilterComponent', () => {
  let component: TranscriptQueriesFilterComponent;
  let fixture: ComponentFixture<TranscriptQueriesFilterComponent>;

  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    filtersServiceMock = {
      transcriptQueries: [],
      getFilterChanges: () => NEVER,
      refreshFilters: () => {},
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
    expect(component.transcriptQueries).toEqual([]);
  });

  it('transcriptDisplay should return formatted transcriptQueries as an array', () => {
    filtersServiceMock.transcriptQueries = [new TranscriptSearchFilter('test', 'either', 'any')];

    expect(component.transcriptDisplay).toEqual([
      `test <sup class="text-xs text-indigo-500 rounded-sm">e</sup>`,
    ]);
  });

  describe('clearTranscriptQueries()', () => {
    it('should empty FiltersService.transcriptQueries array', () => {
      filtersServiceMock.transcriptQueries.push('' as any);
      component.clearTranscriptQueries();

      expect(filtersServiceMock.transcriptQueries.length).toEqual(0);
    });

    it('should call FiltersService.refreshFilters()', () => {
      const spy = spyOn(filtersServiceMock, 'refreshFilters');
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

    it('should call FiltersService.refreshFilters()', () => {
      const spy = spyOn(filtersServiceMock, 'refreshFilters');
      component.removeTranscriptQuery(transcriptQueryToRemove);

      expect(spy).toHaveBeenCalled();
    });
  });
});
