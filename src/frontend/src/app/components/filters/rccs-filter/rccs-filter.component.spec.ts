import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RccsFilterComponent } from './rccs-filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { Moment } from 'moment';
import { SearchFilter } from 'src/app/models/search-filter';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('RccsFilterComponent', () => {
  let component: RccsFilterComponent;
  let fixture: ComponentFixture<RccsFilterComponent>;

  let momentMock: Moment;
  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    momentMock = { local: () => momentMock, format: () => '1000-10-10' } as any;

    filtersServiceMock = {
      from: momentMock,
      to: momentMock,
      transcriptQueries: [],
      rccs: [],
      refreshFilters: () => {},
      updateFilters: () => {},
    } as any;

    TestBed.configureTestingModule({
      declarations: [RccsFilterComponent],
      providers: [{ provide: FiltersService, useValue: filtersServiceMock }],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RccsFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('rccsDisplay', () => {
    it('should display `Nothing Selected` if there is no selected values', () => {
      expect(component.rccsDisplay[0]).toEqual(
        '<span class="font-normal text-gray-500">Nothing selected</span>'
      );
    });

    it('should display `R` if rccsRequired is true', () => {
      filtersServiceMock.rccRequired = true;
      expect(component.rccsDisplay[0]).toContain('<span title="RCC Required">R</span>');
    });

    it('should display `P` if rccsRresent is true', () => {
      filtersServiceMock.rccPresent = true;
      expect(component.rccsDisplay[0]).toContain('<span title="RCC Present">P</span>');
    });

    it('should display `H` if rccHit is true', () => {
      filtersServiceMock.rccHit = true;
      expect(component.rccsDisplay[0]).toContain('<span title="RCC Hit">H</span>');
    });

    it('should display `M` if rccHit is false', () => {
      filtersServiceMock.rccHit = false;
      expect(component.rccsDisplay[0]).toContain('<span title="RCC Miss">M</span>');
    });
  });

  describe('ngOnDestroy()', () => {
    it('should set FiltersService.rccRequired to false', () => {
      filtersServiceMock.rccRequired = true;
      component.ngOnDestroy();

      expect(filtersServiceMock.rccRequired).toBeFalse();
    });

    it('should set FiltersService.rccPresent to false', () => {
      filtersServiceMock.rccPresent = true;
      component.ngOnDestroy();

      expect(filtersServiceMock.rccPresent).toBeFalse();
    });

    it('should set FiltersService.rccHit to undefined', () => {
      filtersServiceMock.rccHit = true;
      component.ngOnDestroy();

      expect(filtersServiceMock.rccHit).toBeUndefined();
    });

    it('should de-select all FiltersService.rccs', () => {
      filtersServiceMock.rccs.push(new SearchFilter('testrcc', 'testrcc', true));
      component.ngOnDestroy();

      filtersServiceMock.rccs.forEach((rcc) => {
        expect(rcc.selected).toBeFalse();
      });
    });

    it('should call FiltersService.updateFilters()', () => {
      filtersServiceMock.rccHit = true;
      const spy = spyOn(filtersServiceMock, 'updateFilters');

      component.ngOnDestroy();

      expect(spy).toHaveBeenCalled();
    });
  });
});
