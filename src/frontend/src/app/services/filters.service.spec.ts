import {
  FiltersService,
  FnCreateSession,
  FnGetFilterLists,
  FilterError,
  FilterWarning,
  UserFilters,
  FilterNameValue,
} from './filters.service';
import { of, NEVER, ReplaySubject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { cold } from 'jasmine-marbles';
import { IGNORE_SESSION_HEADERS } from '../auth.interceptor';
import { HttpClient } from '@angular/common/http';
import { UserDataService } from './user-data.service';
import { SessionService } from './session.service';
import { SearchFilter, TranscriptSearchFilter } from '../models/search-filter';
import { InteractionSummary } from '../models/interaction-summary';
import moment from 'moment';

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

      it('should push `{ loading: true }` to getFilterChanges()', () => {
        const expected = cold('a', { a: { loading: true } });

        expect(service.getFilterChanges()).toBeObservable(expected);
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
        ['fn_get_filter_lists', IGNORE_SESSION_HEADERS],
        ['fn_create_session', IGNORE_SESSION_HEADERS],
      ]);
    });

    describe('api calls', () => {
      let httpMock: HttpClient;

      let createSessionMock: FnCreateSession;
      let filtersMock: FnGetFilterLists;
      let userDataServiceMock: UserDataService;
      let sessionServiceMock: SessionService;

      beforeEach(() => {
        filtersMock = {
          fn_get_filter_lists: [],
        };

        createSessionMock = {
          fn_create_session: [
            { new_session: 'test' },
            {} as any,
            { user_filters: [] },
            { user_data: 'userdata' as any },
          ],
        };

        userDataServiceMock = {
          setUserData: jasmine.createSpy('setUserData'),
        } as any;

        sessionServiceMock = {
          setSession: jasmine.createSpy('setSession'),
        } as any;

        httpMock = {
          get: (url: string) =>
            of(url === 'fn_create_session' ? [createSessionMock] : [filtersMock]),
        } as any;
      });

      it('should call setUserDate() on UserDataService when user data comes in from the `fn_create_session` api', () => {
        service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

        expect(userDataServiceMock.setUserData).toHaveBeenCalledTimes(1);
        expect(userDataServiceMock.setUserData).toHaveBeenCalledWith('userdata' as any);
      });

      it('should call setSession() on SessionService when new session comes in from the `fn_create_session` api', () => {
        service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

        expect(sessionServiceMock.setSession).toHaveBeenCalledTimes(1);
        expect(sessionServiceMock.setSession).toHaveBeenCalledWith('test' as any);
      });

      describe('filter lists from `fn_get_filter_lists` api', () => {
        it('should set filters object', () => {
          filtersMock = {
            fn_get_filter_lists: [{ list_name: 'call_group', list_values: ['test1', 'test2'] }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.filters).toEqual({
            call_group: {
              test1: new SearchFilter('test1', 'test1'),
              test2: new SearchFilter('test2', 'test2'),
            },
          });
        });

        it('should allow for falsy `list_values`', () => {
          filtersMock = {
            fn_get_filter_lists: [{ list_name: 'call_group', list_values: undefined }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.filters).toEqual({
            call_group: {},
          });
        });
      });

      describe('user filters from `fn_create_session` api', () => {
        beforeEach(() => {
          filtersMock = {
            fn_get_filter_lists: [{ list_name: 'call_group', list_values: ['test1', 'test2'] }],
          };
        });

        it('should set selected filters to `true`', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'call_group', filter_value: 'test1' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.filters.call_group.test1.selected).toBeTrue();
          expect(service.filters.call_group.test2.selected).toBeFalse();
        });

        it('should support multiple filter value objects of the same name', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [
              { filter_name: 'call_group', filter_value: 'test1' },
              { filter_name: 'call_group', filter_value: 'test2' },
            ],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.filters.call_group.test1.selected).toBeTrue();
          expect(service.filters.call_group.test2.selected).toBeTrue();
        });

        it('should ignore user filters with falsy value', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'call_group', filter_value: undefined }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.filters.call_group.test1.selected).toBeFalse();
          expect(service.filters.call_group.test2.selected).toBeFalse();
        });

        it('should set from if `date_from` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'date_from', filter_value: '1000-10-10' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.from.format('YYYY-MM-DD')).toEqual('1000-10-10');
        });

        it('should set to if `date_to` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'date_to', filter_value: '1000-10-10' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.to.format('YYYY-MM-DD')).toEqual('1000-10-10');
        });

        describe('transcriptQueries', () => {
          it('should set agent queries if `agent_tsvector` is set', () => {
            createSessionMock.fn_create_session[2] = {
              user_filters: [{ filter_name: 'agent_tsvector', filter_value: 'DIPPYDO' }],
            };

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.transcriptQueries).toEqual([
              new TranscriptSearchFilter('DIPPYDO', 'agent', 'any'),
            ]);
          });

          it('should set caller queries if `caller_tsvector` is set', () => {
            createSessionMock.fn_create_session[2] = {
              user_filters: [{ filter_name: 'caller_tsvector', filter_value: 'testabc123' }],
            };

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.transcriptQueries).toEqual([
              new TranscriptSearchFilter('testabc123', 'customer', 'any'),
            ]);
          });

          it('should set agent queries to `either` if `agent_tsvector` then `caller_tsvector` are the same', () => {
            createSessionMock.fn_create_session[2] = {
              user_filters: [
                { filter_name: 'agent_tsvector', filter_value: 'test555' },
                { filter_name: 'caller_tsvector', filter_value: 'test555' },
              ],
            };

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.transcriptQueries).toEqual([
              new TranscriptSearchFilter('test555', 'either', 'any'),
            ]);
          });

          it('should set customer queries to `either` if `caller_tsvector` then `agent_tsvector` are the same', () => {
            createSessionMock.fn_create_session[2] = {
              user_filters: [
                { filter_name: 'caller_tsvector', filter_value: 'test999' },
                { filter_name: 'agent_tsvector', filter_value: 'test999' },
              ],
            };

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.transcriptQueries).toEqual([
              new TranscriptSearchFilter('test999', 'either', 'any'),
            ]);
          });
        });

        it('should set rccRequred to `true` if `rcc_required` is `1`', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'rcc_required', filter_value: '1' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.rccRequired).toBeTrue();
        });

        it('should set rccPresent to `true` if `rcc_present` is `1`', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'rcc_present', filter_value: '1' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.rccPresent).toBeTrue();
        });

        it('should set rccHit to `true` if `rcc_hit` is `1`', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'rcc_hit', filter_value: '1' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.rccHit).toBeTrue();
        });

        it('should set rccHit to `false` if `rcc_miss` is `1`', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'rcc_miss', filter_value: '1' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.rccHit).toBeFalse();
        });

        it('should set durationFrom if `duration_from` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'duration_from', filter_value: '999' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.durationFrom).toEqual(999);
        });

        it('should set durationTo if `duration_to` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'duration_to', filter_value: '999' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.durationTo).toEqual(999);
        });

        it('should set sentimentFrom if `sentiment_from` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'sentiment_from', filter_value: '999' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.sentimentFrom).toEqual(999);
        });

        it('should set sentimentTo if `sentiment_to` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'sentiment_to', filter_value: '999' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.sentimentTo).toEqual(999);
        });

        it('should set transferCountFrom if `transfer_count_from` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'transfer_count_from', filter_value: '999' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.transferCountFrom).toEqual(999);
        });

        it('should set transferCountTo if `transfer_count_to` is set', () => {
          createSessionMock.fn_create_session[2] = {
            user_filters: [{ filter_name: 'transfer_count_to', filter_value: '999' }],
          };

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.transferCountTo).toEqual(999);
        });

        it('should push `{ loading: false }` to getFilterChanges()', () => {
          const expected = cold('a', { a: { loading: false } });

          service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

          expect(service.getFilterChanges()).toBeObservable(expected);
        });

        describe('interaction summary', () => {
          it('should push summary to summary$', () => {
            const summary: InteractionSummary = {
              total_records: 1,
              filter_records: 12,
              first_date: 'test',
              last_date: 'test123',
              average_call_duration: 123,
              calls_with_rcc: 99,
              percent_with_rcc: 999,
            };

            createSessionMock.fn_create_session[1] = summary;
            const expected = cold('a', { a: { loading: false, data: summary } });

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.summary$).toBeObservable(expected);
          });

          it('should push summary error to summary$ if summary has a chart error', () => {
            const error: FilterError = {
              Filter_Api_Error: 'test error',
            };

            createSessionMock.fn_create_session[1] = error;
            const expected = cold('a', { a: { loading: false, error: error.Filter_Api_Error } });

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.summary$).toBeObservable(expected);
          });

          it('should push summary warning to summary$ if summary has a chart warning', () => {
            const warn: FilterWarning = {
              Filter_Api_Warning: 'test warning',
            };

            createSessionMock.fn_create_session[1] = warn;
            const expected = cold('a', { a: { loading: false, warn: warn.Filter_Api_Warning } });

            service = new FiltersService(httpMock, sessionServiceMock, userDataServiceMock);

            expect(service.summary$).toBeObservable(expected);
          });
        });
      });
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
      expect(service.agents).toEqual([]);
      expect(service.businessLines).toEqual([]);
      expect(service.daysOfTheWeek).toEqual([]);
      expect(service.directions).toEqual([]);
      expect(service.groups).toEqual([]);
      expect(service.markets).toEqual([]);
      expect(service.motivesA).toEqual([]);
      expect(service.motivesB).toEqual([]);
      expect(service.queues).toEqual([]);
      expect(service.sites).toEqual([]);
      expect(service.supervisors).toEqual([]);
      expect(service.regions).toEqual([]);
      expect(service.states).toEqual([]);
      expect(service.rccs).toEqual([]);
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

    it('agents should return values when agent_name is set', () => {
      service.filters.agent_name = { a: 'testone', b: 'testtwo' } as any;
      expect(service.agents).toEqual(['testone', 'testtwo'] as any);
    });

    it('businessLines should return values when business_line is set', () => {
      service.filters.business_line = { a: 'testone', b: 'testtwo' } as any;
      expect(service.businessLines).toEqual(['testone', 'testtwo'] as any);
    });

    it('daysOfTheWeek should return values when call_day_of_week is set', () => {
      service.filters.call_day_of_week = { a: 'testone', b: 'testtwo' } as any;
      expect(service.daysOfTheWeek).toEqual(['testone', 'testtwo'] as any);
    });

    it('directions should return values when call_direction is set', () => {
      service.filters.call_direction = { a: 'testone', b: 'testtwo' } as any;
      expect(service.directions).toEqual(['testone', 'testtwo'] as any);
    });

    it('groups should return values when call_group is set', () => {
      service.filters.call_group = { a: 'testone', b: 'testtwo' } as any;
      expect(service.groups).toEqual(['testone', 'testtwo'] as any);
    });

    it('markets should return values when call_market is set', () => {
      service.filters.call_market = { a: 'testone', b: 'testtwo' } as any;
      expect(service.markets).toEqual(['testone', 'testtwo'] as any);
    });

    it('motivesA should return values when call_motive_a is set', () => {
      service.filters.call_motive_a = { a: 'testone', b: 'testtwo' } as any;
      expect(service.motivesA).toEqual(['testone', 'testtwo'] as any);
    });

    it('motivesB should return values when call_motive_b is set', () => {
      service.filters.call_motive_b = { a: 'testone', b: 'testtwo' } as any;
      expect(service.motivesB).toEqual(['testone', 'testtwo'] as any);
    });

    it('queues should return values when call_queue is set', () => {
      service.filters.call_queue = { a: 'testone', b: 'testtwo' } as any;
      expect(service.queues).toEqual(['testone', 'testtwo'] as any);
    });

    it('sites should return values when call_site is set', () => {
      service.filters.call_site = { a: 'testone', b: 'testtwo' } as any;
      expect(service.sites).toEqual(['testone', 'testtwo'] as any);
    });

    it('supervisors should return values when call_supervisor is set', () => {
      service.filters.call_supervisor = { a: 'testone', b: 'testtwo' } as any;
      expect(service.supervisors).toEqual(['testone', 'testtwo'] as any);
    });

    it('regions should return values when customer_region is set', () => {
      service.filters.customer_region = { a: 'testone', b: 'testtwo' } as any;
      expect(service.regions).toEqual(['testone', 'testtwo'] as any);
    });

    it('states should return values when customer_state is set', () => {
      service.filters.customer_state = { a: 'testone', b: 'testtwo' } as any;
      expect(service.states).toEqual(['testone', 'testtwo'] as any);
    });

    it('rccs should return values when rcc_name is set', () => {
      service.filters.rcc_name = { a: 'testone', b: 'testtwo' } as any;
      expect(service.rccs).toEqual(['testone', 'testtwo'] as any);
    });

    it('totalInFilter() should return the length of the requested filter name', () => {
      service.filters.agent_name = { a: 'testone', b: 'testtwo', c: 'testthree' } as any;
      service.filters.rcc_name = { a: 'testone', b: 'testtwo' } as any;

      expect(service.totalInFilter('agent_name')).toEqual(3);
      expect(service.totalInFilter('rcc_name')).toEqual(2);
    });

    describe('refreshFilters()', () => {
      it('should update filters', () => {
        // tslint:disable-next-line: no-string-literal
        service['_refresh$'] = { next: jasmine.createSpy('refresh') } as any;

        service.refreshFilters();

        // tslint:disable-next-line: no-string-literal
        expect(service['_refresh$'].next).toHaveBeenCalledTimes(1);
      });

      describe('http post details', () => {
        let postSpy: jasmine.Spy;

        function shouldContain(filterName: string, filterValues: any[]) {
          const filters = postSpy.calls
            .allArgs()[0][1]
            .user_filters.filter((x: any) => x.filter_name === filterName);

          expect(filters.length).toEqual(filterValues.length);
          expect(filters).toBeDefined();
          expect(filters).toEqual(
            filterValues.map((value) => ({ filter_name: filterName, filter_value: value }))
          );
        }

        function refreshFilters() {
          service.refreshFilters();
          tick(100);
        }

        beforeEach(() => {
          // tslint:disable-next-line: no-string-literal
          postSpy = spyOn(service['http'], 'post').and.returnValue(NEVER);
        });

        xit('should push filter changes to getFilterChanges()', fakeAsync(() => {
          // tslint:disable-next-line: no-string-literal
          const spy = spyOn(service['_cache$'], 'next');
          postSpy.and.returnValue(of([{ fn_set_user_filter: [] }]));

          refreshFilters();

          expect(spy).toHaveBeenCalledTimes(2);
          expect(spy.calls.allArgs()).toEqual([[{ loading: true }], [{ loading: false }]]);
        }));

        xit('should summary changes to summary$', fakeAsync(() => {
          // tslint:disable-next-line: no-string-literal
          const spy = spyOn(service['_summaryCache$'], 'next');
          postSpy.and.returnValue(of([{ fn_set_user_filter: ['test'] }]));

          refreshFilters();

          expect(spy).toHaveBeenCalledTimes(2);
          expect(spy.calls.allArgs()).toEqual([
            [{ loading: true }],
            [{ loading: false, data: 'test' as any }],
          ]);
        }));

        it('should set `date_from`', fakeAsync(() => {
          service.from = moment('1000-10-10T05:05:55');

          refreshFilters();

          shouldContain('date_from', ['1000-10-10']);
        }));

        it('should set `date_to`', fakeAsync(() => {
          service.to = moment('1000-10-10T05:05:55');

          refreshFilters();

          shouldContain('date_to', ['1000-10-10']);
        }));

        describe('rcc_required', () => {
          it('should set `true` to `1`', fakeAsync(() => {
            service.rccRequired = true;

            refreshFilters();

            shouldContain('rcc_required', ['1']);
          }));

          it('should set `false` to `null`', fakeAsync(() => {
            service.rccRequired = false;

            refreshFilters();

            shouldContain('rcc_required', [null]);
          }));
        });

        describe('rcc_present', () => {
          it('should set `true` to `1`', fakeAsync(() => {
            service.rccPresent = true;

            refreshFilters();

            shouldContain('rcc_present', ['1']);
          }));

          it('should set `false` to `null`', fakeAsync(() => {
            service.rccPresent = false;

            refreshFilters();

            shouldContain('rcc_present', [null]);
          }));
        });

        describe('rcc_hit', () => {
          it('should set `true` to `1`', fakeAsync(() => {
            service.rccHit = true;

            refreshFilters();

            shouldContain('rcc_hit', ['1']);
          }));

          it('should set `false` to `null`', fakeAsync(() => {
            service.rccHit = false;

            refreshFilters();

            shouldContain('rcc_hit', [null]);
          }));

          it('should set `undefined` to `null`', fakeAsync(() => {
            service.rccHit = undefined;

            refreshFilters();

            shouldContain('rcc_hit', [null]);
          }));
        });

        describe('rcc_miss', () => {
          it('should set rccHit as `true` to `null`', fakeAsync(() => {
            service.rccHit = true;

            refreshFilters();

            shouldContain('rcc_miss', [null]);
          }));

          it('should set rccHit as `false` to `1`', fakeAsync(() => {
            service.rccHit = false;

            refreshFilters();

            shouldContain('rcc_miss', ['1']);
          }));

          it('should set rccHit as `undefined` to `null`', fakeAsync(() => {
            service.rccHit = undefined;

            refreshFilters();

            shouldContain('rcc_hit', [null]);
          }));
        });

        describe('duration_from', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.durationFrom = 1;

            refreshFilters();

            shouldContain('duration_from', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.durationFrom = undefined;

            refreshFilters();

            shouldContain('duration_from', [null]);
          }));
        });

        describe('duration_to', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.durationTo = 1;

            refreshFilters();

            shouldContain('duration_to', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.durationFrom = undefined;

            refreshFilters();

            shouldContain('duration_to', [null]);
          }));
        });

        describe('sentiment_from', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.sentimentFrom = 1;

            refreshFilters();

            shouldContain('sentiment_from', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.sentimentFrom = undefined;

            refreshFilters();

            shouldContain('sentiment_from', [null]);
          }));
        });

        describe('sentiment_to', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.sentimentTo = 1;

            refreshFilters();

            shouldContain('sentiment_to', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.sentimentTo = undefined;

            refreshFilters();

            shouldContain('sentiment_to', [null]);
          }));
        });

        describe('transfer_count_from', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.transferCountFrom = 1;

            refreshFilters();

            shouldContain('transfer_count_from', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.transferCountFrom = undefined;

            refreshFilters();

            shouldContain('transfer_count_from', [null]);
          }));
        });

        describe('transfer_count_to', () => {
          it('should set number to a string of that number', fakeAsync(() => {
            service.transferCountTo = 1;

            refreshFilters();

            shouldContain('transfer_count_to', ['1']);
          }));

          it('should set undefined to null', fakeAsync(() => {
            service.transferCountTo = undefined;

            refreshFilters();

            shouldContain('transfer_count_to', [null]);
          }));
        });

        describe('agent_tsvector', () => {
          it('should be set from `agent` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'agent', 'any')];

            refreshFilters();

            shouldContain('agent_tsvector', ['test']);
          }));

          it('should be set from `either` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'either', 'any')];

            refreshFilters();

            shouldContain('agent_tsvector', ['test']);
          }));

          it('should have multiple values if there are multiple transcriptQueries', fakeAsync(() => {
            service.transcriptQueries = [
              new TranscriptSearchFilter('test', 'agent', 'any'),
              new TranscriptSearchFilter('test1', 'agent', 'any'),
              new TranscriptSearchFilter('test2', 'either', 'any'),
            ];

            refreshFilters();

            shouldContain('agent_tsvector', ['test', 'test1', 'test2']);
          }));
        });

        describe('caller_tsvector', () => {
          it('should be set from `customer` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'customer', 'any')];

            refreshFilters();

            shouldContain('caller_tsvector', ['test']);
          }));

          it('should be set from `either` transcriptQueries types', fakeAsync(() => {
            service.transcriptQueries = [new TranscriptSearchFilter('test', 'either', 'any')];

            refreshFilters();

            shouldContain('caller_tsvector', ['test']);
          }));

          it('should have multiple values if there are multiple transcriptQueries', fakeAsync(() => {
            service.transcriptQueries = [
              new TranscriptSearchFilter('test', 'customer', 'any'),
              new TranscriptSearchFilter('test1', 'customer', 'any'),
              new TranscriptSearchFilter('test2', 'either', 'any'),
            ];

            refreshFilters();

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

          refreshFilters();

          shouldContain('call_group', ['selectedvalue']);
        }));
      });
    });
  });
});
