import {
  FiltersService,
  FnCreateSession,
  FnGetFilterLists,
  FilterError,
  FilterWarning,
} from './filters.service';
import { of, NEVER } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { cold } from 'jasmine-marbles';
import { HttpClient } from '@angular/common/http';
import { UserDataService } from './user-data.service';
import { SessionService } from './session.service';
import { SearchFilter, TranscriptSearchFilter } from '../models/search-filter';
import { InteractionSummary } from '../models/interaction-summary';

import { formatISO } from 'date-fns';

describe('FiltersService', () => {
  let service: FiltersService;

  describe('constructor', () => {
    describe('initialisation of loading values', () => {
      beforeEach(() => {
        service = new FiltersService({ get: (..._: any) => NEVER } as any, {} as any, {} as any);
      });

      it('should push `true` to filtersLoading$', () => {
        const expected = cold('a', { a: true });

        expect(service.filtersLoading$).toBeObservable(expected);
      });

      it('should push `{ loading: true }` to filterChanges$', () => {
        const expected = cold('a', { a: { loading: true } });

        expect(service.filterChanges$).toBeObservable(expected);
      });

      it('should push `{ loading: true }` to summary$', () => {
        const expected = cold('a', { a: { loading: true } });

        expect(service.summary$).toBeObservable(expected);
      });
    });

    it('should call http endpoints `fn_get_filter_lists` and `fn_create_session` with IGNORE_SESSION_HEADERS', () => {
      const httpMock = { get: jasmine.createSpy('httpGet') };

      service = new FiltersService(httpMock as any, {} as any, {} as any);

      expect(httpMock.get).toHaveBeenCalledTimes(2);
      expect(httpMock.get.calls.allArgs()).toEqual([
        ['fn_get_filter_lists'],
        ['fn_create_session'],
      ]);
    });
  });

  describe('everything else', () => {
    beforeEach(() => {
      service = new FiltersService(
        { get: (..._: any) => NEVER, post: (..._: any) => NEVER } as any,
        {} as any,
        {} as any
      );
    });

    it('should be created', () => {
      expect(service).toBeTruthy();
      expect(service.filtersLoading$).toBeTruthy();
      expect(service.summary$).toBeTruthy();
      expect(service.agents).toBeUndefined();
      expect(service.businessLines).toBeUndefined();
      expect(service.daysOfTheWeek).toBeUndefined();
      expect(service.directions).toBeUndefined();
      expect(service.groups).toBeUndefined();
      expect(service.markets).toBeUndefined();
      expect(service.motivesA).toBeUndefined();
      expect(service.motivesB).toBeUndefined();
      expect(service.queues).toBeUndefined();
      expect(service.sites).toBeUndefined();
      expect(service.supervisors).toBeUndefined();
      expect(service.regions).toBeUndefined();
      expect(service.states).toBeUndefined();
      expect(service.rccs).toBeUndefined();
      expect(service.from).toBeTruthy();
      expect(service.to).toBeTruthy();
      expect(service.transcriptQueries).toEqual([]);
      expect(service.durationFrom).toBeUndefined();
      expect(service.durationTo).toBeUndefined();
      expect(service.sentimentFrom).toBeUndefined();
      expect(service.sentimentTo).toBeUndefined();
      expect(service.transferCountFrom).toBeUndefined();
      expect(service.transferCountTo).toBeUndefined();
      expect(service.rccRequired).toBeFalse();
      expect(service.rccPresent).toBeFalse();
      expect(service.rccHit).toBeUndefined();
    });

    it('totalInFilter() should return the length of the requested filter name', () => {
      service.filters.agent_name = { a: 'testone', b: 'testtwo', c: 'testthree' } as any;
      service.filters.rcc_name = { a: 'testone', b: 'testtwo' } as any;

      expect(service.totalInFilter('agent_name')).toEqual(3);
      expect(service.totalInFilter('rcc_name')).toEqual(2);
    });

    describe('updateFilters()', () => {
      describe('http post details', () => {
        let postSpy: jasmine.Spy;

        function shouldContain(filterName: string, filterValues: any[]): void {
          const filters = postSpy.calls
            .allArgs()[0][1]
            .user_filters.filter((x: any) => x.filter_name === filterName);

          expect(filters.length).toEqual(filterValues.length);
          expect(filters).toBeDefined();
          expect(filters).toEqual(
            filterValues.map((value) => ({ filter_name: filterName, filter_value: value }))
          );
        }

        function updateFilters(): void {
          service.updateFilters();
          tick(100);
        }

        beforeEach(() => {
          // tslint:disable-next-line: no-string-literal
          postSpy = spyOn(service['http'], 'post').and.returnValue(NEVER);
        });

        xit('should push filter changes to filterChanges$', fakeAsync(() => {
          // tslint:disable-next-line: no-string-literal
          const spy = spyOn(service['_cache$'], 'next');
          postSpy.and.returnValue(of([{ fn_set_user_filter: [] }]));

          updateFilters();

          expect(spy).toHaveBeenCalledTimes(2);
          expect(spy.calls.allArgs()).toEqual([[{ loading: true }], [{ loading: false }]]);
        }));

        xit('should summary changes to summary$', fakeAsync(() => {
          // tslint:disable-next-line: no-string-literal
          const spy = spyOn(service['_summaryCache$'], 'next');
          postSpy.and.returnValue(of([{ fn_set_user_filter: ['test'] }]));

          updateFilters();

          expect(spy).toHaveBeenCalledTimes(2);
          expect(spy.calls.allArgs()).toEqual([
            [{ loading: true }],
            [{ loading: false, data: 'test' as any }],
          ]);
        }));

        it('should set `date_from`', fakeAsync(() => {
          service.from = new Date('1000-10-10T05:05:55');

          updateFilters();

          shouldContain('date_from', ['1000-10-10']);
        }));

        it('should set `date_to`', fakeAsync(() => {
          service.to = new Date('1000-10-10T05:05:55');

          updateFilters();

          shouldContain('date_to', ['1000-10-10']);
        }));

        describe('rcc_required', () => {
          it('should set `true` to `1`', fakeAsync(() => {
            service.rccRequired = true;

            updateFilters();

            shouldContain('rcc_required', ['1']);
          }));

          it('should set `false` to `null`', fakeAsync(() => {
            service.rccRequired = false;

            updateFilters();

            shouldContain('rcc_required', [null]);
          }));
        });

        describe('rcc_present', () => {
          it('should set `true` to `1`', fakeAsync(() => {
            service.rccPresent = true;

            updateFilters();

            shouldContain('rcc_present', ['1']);
          }));

          it('should set `false` to `null`', fakeAsync(() => {
            service.rccPresent = false;

            updateFilters();

            shouldContain('rcc_present', [null]);
          }));
        });

        describe('rcc_hit', () => {
          it('should set `true` to `1`', fakeAsync(() => {
            service.rccHit = true;

            updateFilters();

            shouldContain('rcc_hit', ['1']);
          }));

          it('should set `false` to `null`', fakeAsync(() => {
            service.rccHit = false;

            updateFilters();

            shouldContain('rcc_hit', [null]);
          }));

          it('should set `undefined` to `null`', fakeAsync(() => {
            service.rccHit = undefined;

            updateFilters();

            shouldContain('rcc_hit', [null]);
          }));
        });

        describe('rcc_miss', () => {
          it('should set rccHit as `true` to `null`', fakeAsync(() => {
            service.rccHit = true;

            updateFilters();

            shouldContain('rcc_miss', [null]);
          }));

          it('should set rccHit as `false` to `1`', fakeAsync(() => {
            service.rccHit = false;

            updateFilters();

            shouldContain('rcc_miss', ['1']);
          }));

          it('should set rccHit as `undefined` to `null`', fakeAsync(() => {
            service.rccHit = undefined;

            updateFilters();

            shouldContain('rcc_hit', [null]);
          }));
        });

        describe('duration_from', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.durationFrom = 1;

            updateFilters();

            shouldContain('duration_from', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.durationFrom = undefined;

            updateFilters();

            shouldContain('duration_from', [null]);
          }));
        });

        describe('duration_to', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.durationTo = 1;

            updateFilters();

            shouldContain('duration_to', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.durationFrom = undefined;

            updateFilters();

            shouldContain('duration_to', [null]);
          }));
        });

        describe('sentiment_from', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.sentimentFrom = 1;

            updateFilters();

            shouldContain('sentiment_from', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.sentimentFrom = undefined;

            updateFilters();

            shouldContain('sentiment_from', [null]);
          }));
        });

        describe('sentiment_to', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.sentimentTo = 1;

            updateFilters();

            shouldContain('sentiment_to', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.sentimentTo = undefined;

            updateFilters();

            shouldContain('sentiment_to', [null]);
          }));
        });

        describe('transfer_count_from', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.transferCountFrom = 1;

            updateFilters();

            shouldContain('transfer_count_from', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.transferCountFrom = undefined;

            updateFilters();

            shouldContain('transfer_count_from', [null]);
          }));
        });

        describe('transfer_count_to', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.transferCountTo = 1;

            updateFilters();

            shouldContain('transfer_count_to', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.transferCountTo = undefined;

            updateFilters();

            shouldContain('transfer_count_to', [null]);
          }));
        });

        describe('agent_tsvector', () => {
          it('should be set from `agent` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'agent', 'any')];

            updateFilters();

            shouldContain('agent_tsvector', ['test']);
          }));

          it('should be set from `either` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'either', 'any')];

            updateFilters();

            shouldContain('agent_tsvector', ['test']);
          }));

          it('should have multiple values if there are multiple transcriptQueries', fakeAsync(() => {
            service.transcriptQueries = [
              new TranscriptSearchFilter('test', 'agent', 'any'),
              new TranscriptSearchFilter('test1', 'agent', 'any'),
              new TranscriptSearchFilter('test2', 'either', 'any'),
            ];

            updateFilters();

            shouldContain('agent_tsvector', ['test', 'test1', 'test2']);
          }));
        });

        describe('caller_tsvector', () => {
          it('should be set from `customer` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'customer', 'any')];

            updateFilters();

            shouldContain('caller_tsvector', ['test']);
          }));

          it('should be set from `either` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'either', 'any')];

            updateFilters();

            shouldContain('caller_tsvector', ['test']);
          }));

          it('should have multiple values if there are multiple transcriptQueries', fakeAsync(() => {
            service.transcriptQueries = [
              new TranscriptSearchFilter('test', 'customer', 'any'),
              new TranscriptSearchFilter('test1', 'customer', 'any'),
              new TranscriptSearchFilter('test2', 'either', 'any'),
            ];

            updateFilters();

            shouldContain('caller_tsvector', ['test', 'test1', 'test2']);
          }));
        });

        it('other selected filters should have their values posted', fakeAsync(() => {
          service.filters = {
            call_group: {
              testnotselected: new SearchFilter('notselectedvalue', 'notselectedname'),
              testselected: new SearchFilter('selectedvalue', 'selectedname', true),
            },
          };

          updateFilters();

          shouldContain('call_group', ['selectedvalue']);
        }));
      });
    });
  });
});
