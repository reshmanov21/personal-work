import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MotivesComponent, Motive, MotiveNamed } from './motives.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { cold } from 'jasmine-marbles';

import { ChartService } from 'src/app/services/chart.service';
import { FiltersService } from 'src/app/services/filters.service';
import { SearchFilter } from 'src/app/models/search-filter';
import { AlertComponent } from 'src/app/components/alert/alert.component';
import { SortableTableComponent } from 'src/app/components/sortable-table/sortable-table.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ElementRef } from '@angular/core';
import { testChartContainers } from 'src/app/test-helpers.spec';

describe('MotivesComponent', () => {
  let chartServiceMock: ChartService;
  let filtersServiceMock: FiltersService;
  let testFilterA: SearchFilter;
  let testFilterB: SearchFilter;
  let component: MotivesComponent;
  let fixture: ComponentFixture<MotivesComponent>;

  beforeEach(async(() => {
    testFilterA = new SearchFilter('testA', 'testA', false);
    testFilterB = new SearchFilter('testB', 'testB', false);

    filtersServiceMock = {
      filters: { call_motive_a: { testA: testFilterA }, call_motive_b: { testB: testFilterB } },
      refreshFilters: () => {},
    } as any;

    chartServiceMock = {
      getChart: () => of({ loading: false, data: [] }),
    } as any;

    TestBed.configureTestingModule({
      declarations: [AlertComponent, MotivesComponent, SortableTableComponent],
      providers: [
        { provide: FiltersService, useValue: filtersServiceMock },
        { provide: ChartService, useValue: chartServiceMock },
      ],
      imports: [HttpClientTestingModule, RouterTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MotivesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.showBreakdown).toBeFalse();
  });

  describe('showBreakdown', () => {
    let router: Router;
    let route: ActivatedRoute;
    let spy: jasmine.Spy;

    beforeEach(() => {
      router = TestBed.inject(Router);
      route = TestBed.inject(ActivatedRoute);
      spy = spyOn(router, 'navigate');
    });

    it('should navigate to table when showBreakdown is `true`', () => {
      component.showBreakdown = true;

      expect(spy).toHaveBeenCalledWith([], {
        relativeTo: route,
        queryParams: { d: 'table' },
        queryParamsHandling: 'merge',
      });
    });

    it('should navigate to chart when showBreakdown is `false`', () => {
      component.showBreakdown = false;

      expect(spy).toHaveBeenCalledWith([], {
        relativeTo: route,
        queryParams: { d: 'chart' },
        queryParamsHandling: 'merge',
      });
    });
  });

  testChartContainers([
    {
      name: 'motivesAContainer',
      // tslint:disable-next-line: no-string-literal
      setChart: (chart) => (component['motivesAChart'] = chart),
      setContainer: (container) => (component.motivesAContainer = container),
    },
    {
      name: 'motivesBContainer',
      // tslint:disable-next-line: no-string-literal
      setChart: (chart) => (component['motivesBChart'] = chart),
      setContainer: (container) => (component.motivesBContainer = container),
    },
  ]);

  describe('selectA()', () => {
    it('should select `testA` Motive A filter', () => {
      component.selectA('testA');

      expect(testFilterA.selected).toBeTrue();
    });

    it('should call refreshFilters() on FilterService', () => {
      const spy = spyOn(filtersServiceMock, 'refreshFilters');
      component.selectA('testA');

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('selectB()', () => {
    it('should select `testB` Motive B filter', () => {
      component.selectB('testB');

      expect(testFilterB.selected).toBeTrue();
    });

    it('should call refreshFilters() on FilterService', () => {
      const spy = spyOn(filtersServiceMock, 'refreshFilters');
      component.selectB('testB');

      expect(spy).toHaveBeenCalled();
    });
  });

  it('motiveClick should return click object for table', () => {
    expect(component.motiveClick).toEqual({
      'Motive A': jasmine.any(Function),
      'Motive B': jasmine.any(Function),
    });
  });
});
