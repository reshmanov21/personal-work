import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DateFilterComponent } from './date-filter.component';
import { Moment } from 'moment';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FiltersService } from 'src/app/services/filters.service';

describe('DateFilterComponent', () => {
  let component: DateFilterComponent;
  let fixture: ComponentFixture<DateFilterComponent>;

  let momentMock: Moment;
  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    momentMock = { format: () => '1000-10-10' } as any;

    filtersServiceMock = {
      from: momentMock,
      to: momentMock,
      refreshFilters: () => {},
    } as any;

    TestBed.configureTestingModule({
      declarations: [DateFilterComponent],
      providers: [{ provide: FiltersService, useValue: filtersServiceMock }],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.fromDate).toBeTruthy();
    expect(component.toDate).toBeTruthy();
    expect(component.dateDisplay).toBeTruthy();
  });

  describe('dateDisplay', () => {
    it('should return formatted from/to dates as an array', () => {
      const spy = spyOn(momentMock, 'format').and.returnValue('1010/10/10');

      const display = component.dateDisplay;

      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy).toHaveBeenCalledWith('L');
      expect(display).toEqual([
        `<span class="text-xs text-indigo-500 rounded-sm">from</span> 1010/10/10`,
        `<span class="text-xs text-indigo-500 rounded-sm">to</span> 1010/10/10`,
      ]);
    });
  });
});
