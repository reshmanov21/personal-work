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
    expect(component.isSeconds).toBeFalse();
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
});
