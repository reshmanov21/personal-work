import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginationComponent } from './pagination.component';
import { IconsModule } from 'src/app/icons/icons.module';

describe('PaginationComponent', () => {
  let component: PaginationComponent;
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [PaginationComponent],
      imports: [IconsModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.lengthNumber).toEqual(1);
    expect(component.infinite).toBeFalse();
    expect(component.progress).toBeFalse();
    expect(component.notMargin).toBeFalse();
    expect(component.buttonsDotted).toBeFalse();
    expect(component.notArrows).toBeFalse();
    expect(component.circle).toBeFalse();
    expect(component.square).toBeFalse();
    expect(component.disabled).toBeFalse();
    expect(component.disabledItems).toEqual([]);
    expect(component.loadingItems).toEqual([]);
  });

  describe('set value', () => {
    it('should not do anything if value unchanged', () => {
      const spy = spyOn(component, 'calculateButtons' as any);

      component.value = 1;

      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should call calculateButtons()', () => {
      const spy = spyOn(component, 'calculateButtons' as any);

      component.value = 9;

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit valueChange', () => {
      const spy = spyOn(component.valueChange, 'emit');

      component.value = 9;

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(9);
    });

    it('should set activeClassMove to `true` if pagination element is truthy', () => {
      const spy = spyOn(component.valueChange, 'emit');

      component.value = 9;

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(9);
    });
  });

  describe('set length', () => {
    it('should call calculateButtons()', () => {
      const spy = spyOn(component, 'calculateButtons' as any);

      component.length = 9;

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should set lengthNumber to length', () => {
      component.length = 9;
      expect(component.lengthNumber).toEqual(9);
    });

    it('should set lengthNumber to length if string', () => {
      component.length = '9';
      expect(component.lengthNumber).toEqual(9);
    });

    it('should call calculateButtons()', () => {
      const spy = spyOn(component, 'calculateButtons' as any);

      component.length = 9;

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('set max should call calculateButtons()', () => {
    const spy = spyOn(component, 'calculateButtons' as any);

    component.max = 9;

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('getButtons() should return array of button numbers', () => {
    expect(component.getButtons()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(component.getButtons(undefined, undefined)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(component.getButtons(null, null)).toEqual([]);
    expect(component.getButtons(10, 2)).toEqual([]);
    expect(component.getButtons(-2, 2)).toEqual([-2, -1, 0, 1, 2]);
    expect(component.getButtons(4, 9)).toEqual([4, 5, 6, 7, 8, 9]);
    expect(component.getButtons(100, 102)).toEqual([100, 101, 102]);
    expect(component.getButtons(100, 100)).toEqual([100]);
  });

  describe('previous()', () => {
    it('should set to previous number', () => {
      component.lengthNumber = 10;
      component.value = 2;
      component.previous();

      expect(component.value).toEqual(1);
    });

    it('should wrap to end if infinite is `true`', () => {
      component.infinite = true;
      component.lengthNumber = 10;
      component.value = 1;
      component.previous();

      expect(component.value).toEqual(10);
    });

    it('should not change if infinite is `false` and already at minimum value', () => {
      component.lengthNumber = 10;
      component.value = 1;
      component.previous();

      expect(component.value).toEqual(1);
    });
  });

  describe('next()', () => {
    it('should set to next number', () => {
      component.lengthNumber = 10;
      component.value = 1;
      component.next();

      expect(component.value).toEqual(2);
    });

    it('should wrap to start if infinite is `true`', () => {
      component.infinite = true;
      component.lengthNumber = 10;
      component.value = 10;
      component.next();

      expect(component.value).toEqual(1);
    });

    it('should not change if infinite is `false` and already at maximum value', () => {
      component.lengthNumber = 10;
      component.value = 10;
      component.next();

      expect(component.value).toEqual(10);
    });
  });

  describe('dotted()', () => {
    it('should skip forward dottedNumber if button is next', () => {
      component.lengthNumber = 10;
      component.value = 1;
      component.dottedNumber = 5;

      component.dotted({ next: true } as any);

      expect(component.value).toEqual(6);
    });

    it('should skip backwards dottedNumber if button is not next', () => {
      component.lengthNumber = 10;
      component.value = 6;
      component.dottedNumber = 5;

      component.dotted({ next: false } as any);

      expect(component.value).toEqual(1);
    });

    it('should set value to legnth if value + dottedNumber is greater than length and button is next', () => {
      component.lengthNumber = 10;
      component.value = 8;
      component.dottedNumber = 5;

      component.dotted({ next: true } as any);

      expect(component.value).toEqual(10);
    });

    it('should set value to 1 if value - dottedNumber is less than 1 and button is not next', () => {
      component.lengthNumber = 10;
      component.value = 2;
      component.dottedNumber = 5;

      component.dotted({ next: false } as any);

      expect(component.value).toEqual(1);
    });

    it('should always skip backwards if value = length', () => {
      component.lengthNumber = 10;
      component.value = 10;
      component.dottedNumber = 5;

      component.dotted({ next: true } as any);

      expect(component.value).toEqual(5);
    });
  });
});
