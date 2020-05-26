import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';

import { FilterComponent } from './filter.component';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EventEmitter } from '@angular/core';
import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';

describe('FilterComponent', () => {
  let component: FilterComponent;
  let fixture: ComponentFixture<FilterComponent>;
  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    filtersServiceMock = {
      refreshFilters: () => {},
    } as any;

    TestBed.configureTestingModule({
      declarations: [FilterComponent],
      providers: [{ provide: FiltersService, useValue: filtersServiceMock }],
      imports: [FormsModule, HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.selectedValues).toEqual([]);
    expect(component.heading).toBeUndefined();
    expect(component.filters).toBeUndefined();
  });

  describe('selectedValues', () => {
    it('should return empty array if selectedValues is empty', () => {
      component.selectedValues = [];
      expect(component.selectedValues).toEqual([]);
    });

    it('should return empty array if selectedValues is undefined', () => {
      component.selectedValues = undefined;
      expect(component.selectedValues).toEqual([]);
    });

    it('should return selected values if it is set', () => {
      component.selectedValues = ['test', 'two'];
      expect(component.selectedValues).toBe(component.selectedValues);
    });

    it('should return filter names selectedValues is not set and filters has value', () => {
      component.filters = [new SearchFilter('test_key', 'test_name', true)];
      expect(component.selectedValues).toEqual(['test_name']);
    });
  });

  describe('openPopup()', () => {
    it('should call open() on the dropdown', () => {
      const spy = jasmine.createSpy('open');
      // tslint:disable-next-line: no-string-literal
      component['dropdown'] = { open: spy } as any;

      component.openPopup();

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not throw an error if dropdown is not set', () => {
      // tslint:disable-next-line: no-string-literal
      component['dropdown'] = undefined;

      component.openPopup();

      expect().nothing();
    });
  });
});
