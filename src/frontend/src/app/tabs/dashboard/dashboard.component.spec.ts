import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { DashboardComponent } from './dashboard.component';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DurationToTimePipe } from 'src/app/pipes/duration-to-time.pipe';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MotivesComponent } from './motives/motives.component';
import { RouterTestingModule } from '@angular/router/testing';
import { AlertComponent } from 'src/app/components/alert/alert.component';
import { ChartService } from 'src/app/services/chart.service';
import { SortableTableComponent } from 'src/app/components/sortable-table/sortable-table.component';
import { SummaryComponent } from 'src/app/layout/summary/summary.component';
import { SummaryBoxComponent } from 'src/app/components/summary-box/summary-box.component';
import { ElementRef } from '@angular/core';
import { FiltersService } from 'src/app/services/filters.service';
import { SearchFilter } from 'src/app/models/search-filter';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let filtersServiceMock: FiltersService;
  let chartServiceMock: ChartService;
  let testRccFilter: SearchFilter;

  beforeEach(async(() => {
    testRccFilter = new SearchFilter('testrcc', 'testrcc', false);

    filtersServiceMock = {
      filters: {
        rcc_name: { testrcc: testRccFilter },
      },
      refreshFilters: () => {},
      updateFilters: () => {},
    } as any;

    chartServiceMock = {
      getChart: () =>
        of({
          rows: '',
          totalRows: '',
          page: '',
          totalPages: '',
          chartData: [
            {
              row_id: 1,
              rcc_name: 'test',
              rcc_required: 1,
              rcc_present: 1,
              rcc_hit: 1,
              rcc_miss: 1,
              rcc_hit_percent: 100,
            },
          ],
        }),
    } as any;

    TestBed.configureTestingModule({
      declarations: [
        AlertComponent,
        MotivesComponent,
        DashboardComponent,
        DurationToTimePipe,
        SortableTableComponent,
        SummaryComponent,
        SummaryBoxComponent,
      ],
      providers: [
        { provide: ChartService, useValue: chartServiceMock },
        { provide: FiltersService, useValue: filtersServiceMock },
      ],
      imports: [HttpClientTestingModule, FontAwesomeModule, RouterTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('chart containers', () => {
    let chartMock: { container: jasmine.Spy; draw: jasmine.Spy };

    beforeEach(() => {
      chartMock = {
        container: jasmine.createSpy(),
        draw: jasmine.createSpy(),
      };

      chartMock.container.and.returnValue(chartMock);
      chartMock.draw.and.returnValue(chartMock);
    });

    describe('scoreContainer', () => {
      beforeEach(() => {
        // tslint:disable-next-line: no-string-literal
        component['scoreChart'] = chartMock as any;
      });

      it('should set chart container and call draw() when element set', () => {
        const elementMock: ElementRef = { nativeElement: {} };
        component.scoreContainer = elementMock as any;

        expect(chartMock.container).toHaveBeenCalledWith(elementMock.nativeElement);
        expect(chartMock.draw).toHaveBeenCalled();
      });

      it('should not call anything if container is cleared', () => {
        component.scoreContainer = undefined;

        expect(chartMock.container).toHaveBeenCalledTimes(0);
        expect(chartMock.draw).toHaveBeenCalledTimes(0);
      });
    });

    describe('mapChartContainer', () => {
      beforeEach(() => {
        // tslint:disable-next-line: no-string-literal
        component['mapChart'] = chartMock as any;
      });

      it('should set chart container and call draw() when element set', () => {
        const elementMock: ElementRef = { nativeElement: {} };
        component.mapChartContainer = elementMock as any;

        expect(chartMock.container).toHaveBeenCalledWith(elementMock.nativeElement);
        expect(chartMock.draw).toHaveBeenCalled();
      });

      it('should not call anything if container is cleared', () => {
        component.mapChartContainer = undefined;

        expect(chartMock.container).toHaveBeenCalledTimes(0);
        expect(chartMock.draw).toHaveBeenCalledTimes(0);
      });
    });
  });

  describe('selectRcc()', () => {
    it('should select `testrcc` filter', () => {
      component.selectRcc('testrcc');

      expect(testRccFilter.selected).toBeTrue();
    });

    it('should call updateFilters() on FilterService', () => {
      const spy = spyOn(filtersServiceMock, 'updateFilters');
      component.selectRcc('testrcc');

      expect(spy).toHaveBeenCalled();
    });
  });

  it('rccClick should return click object for table', () => {
    expect(component.rccClick).toEqual({ Name: jasmine.any(Function) });
  });
});
