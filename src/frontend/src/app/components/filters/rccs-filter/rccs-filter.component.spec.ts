import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RccsFilterComponent } from './rccs-filter.component';
import { FiltersService } from 'src/app/services/filters.service';
import { SearchFilter } from 'src/app/models/search-filter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Observable, Subject } from 'rxjs';
import { cold } from 'jasmine-marbles';

describe('RccsFilterComponent', () => {
  let component: RccsFilterComponent;
  let fixture: ComponentFixture<RccsFilterComponent>;

  let momentMock: any;
  let filtersServiceMock: FiltersService;
  let filterChanges$: Subject<void>;

  beforeEach(async(() => {
    momentMock = { local: () => momentMock, format: () => '1000-10-10' } as any;

    filterChanges$ = new Subject<void>();

    filtersServiceMock = {
      from: momentMock,
      to: momentMock,
      transcriptQueries: [],
      rccs: [],
      filterChanges$,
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
