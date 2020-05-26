import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RangeFilterComponent } from './range-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EventEmitter } from '@angular/core';
import { FilterComponent } from '../filter/filter.component';

describe('RangeFilterComponent', () => {
  let component: RangeFilterComponent;
  let fixture: ComponentFixture<RangeFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [RangeFilterComponent, FilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RangeFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.heading).toBeUndefined();
    expect(component.timescale).toBeUndefined();
    expect(component.from).toBeUndefined();
    expect(component.to).toBeUndefined();
    expect(component.fromChange).toEqual(new EventEmitter<number | undefined>());
    expect(component.toChange).toEqual(new EventEmitter<number | undefined>());
  });

  describe('reset', () => {
    it('should set `from` to undefined', () => {
      // tslint:disable-next-line: no-string-literal
      component['_from'] = 999;
      component.reset();

      expect(component.from).toBeUndefined();
    });

    it('should set `to` to undefined', () => {
      // tslint:disable-next-line: no-string-literal
      component['_to'] = 999;
      component.reset();

      expect(component.to).toBeUndefined();
    });

    it('should emit from valueChanged', () => {
      const spy = spyOn(component.valueChanged, 'emit');
      // tslint:disable: no-string-literal
      component['_from'] = 1;
      component['_to'] = 1;
      // tslint:enable: no-string-literal

      component.reset();

      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  describe('rangeDisplay', () => {
    it('should return any if from is not set', () => {
      expect(component.rangeDisplay[0]).toEqual(
        `<span class="text-xs text-indigo-500 rounded-sm">from</span> any`
      );
    });

    it('should return any if to is not set', () => {
      expect(component.rangeDisplay[1]).toEqual(
        `<span class="text-xs text-indigo-500 rounded-sm">to</span> any`
      );
    });

    it('should return from value if from is set without timescale', () => {
      component.from = 999;

      expect(component.rangeDisplay[0]).toEqual(
        `<span class="text-xs text-indigo-500 rounded-sm">from</span> 999`
      );
    });

    it('should return to value if to is set without timescale', () => {
      component.to = 999;

      expect(component.rangeDisplay[1]).toEqual(
        `<span class="text-xs text-indigo-500 rounded-sm">to</span> 999`
      );
    });

    it('should return transformed from value if from is set with timescale', () => {
      const spy = jasmine.createSpy('transform').and.returnValue('transform_test');
      // tslint:disable-next-line: no-string-literal
      component['timePipe'] = { transform: spy } as any;

      component.timescale = 'seconds';
      component.from = 999;

      const result = component.rangeDisplay[0];

      expect(spy).toHaveBeenCalledWith(999, 'seconds');
      expect(result).toEqual(
        `<span class="text-xs text-indigo-500 rounded-sm">from</span> transform_test`
      );
    });

    it('should return transformed to value if from is set with timescale', () => {
      const spy = jasmine.createSpy('transform').and.returnValue('transform_test');
      // tslint:disable-next-line: no-string-literal
      component['timePipe'] = { transform: spy } as any;

      component.timescale = 'seconds';
      component.to = 999;

      const result = component.rangeDisplay[1];

      expect(spy).toHaveBeenCalledWith(999, 'seconds');
      expect(result).toEqual(
        `<span class="text-xs text-indigo-500 rounded-sm">to</span> transform_test`
      );
    });
  });
});
