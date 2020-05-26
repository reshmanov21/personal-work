import { FormsModule } from '@angular/forms';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InteractionsComponent } from './interactions.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { RouterTestingModule } from '@angular/router/testing';
import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { PaginationComponent } from 'src/app/components/pagination/pagination.component';
import { IconsModule } from 'src/app/icons/icons.module';
import { AlertComponent } from 'src/app/components/alert/alert.component';
import { Router, ActivatedRoute } from '@angular/router';
import * as dragDrop from '@angular/cdk/drag-drop';
import { OverlayModule } from '@angular/cdk/overlay';

describe('InteractionsComponent', () => {
  let component: InteractionsComponent;
  let fixture: ComponentFixture<InteractionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DropdownComponent, PaginationComponent, InteractionsComponent, AlertComponent],
      imports: [
        IconsModule,
        HttpClientTestingModule,
        FontAwesomeModule,
        FormsModule,
        RouterTestingModule,
        OverlayModule,
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InteractionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('set page', () => {
    let navspy: jasmine.Spy;

    beforeEach(() => {
      navspy = jasmine.createSpy('routernavspy');

      // tslint:disable-next-line: no-string-literal
      component['router'] = { navigate: navspy } as any;
    });

    it('should not nativate if page is falsy', () => {
      component.page = null;

      expect(navspy).toHaveBeenCalledTimes(0);
    });

    it('should not nativate if page is the same', () => {
      // tslint:disable-next-line: no-string-literal
      component['_page'] = 10;

      component.page = 10;

      expect(navspy).toHaveBeenCalledTimes(0);
    });

    it('should not nativate if page is falsy', () => {
      component.page = null;

      expect(navspy).toHaveBeenCalledTimes(0);
    });

    it('should set page', () => {
      component.page = 10;

      // tslint:disable-next-line: no-string-literal
      expect(component['_page']).toEqual(10);
    });

    it('should nativate', () => {
      component.page = 10;

      expect(navspy).toHaveBeenCalledTimes(1);
      expect(navspy).toHaveBeenCalledWith([], {
        relativeTo: jasmine.any(ActivatedRoute),
        queryParams: { page: 10 },
        queryParamsHandling: 'merge',
      });
    });
  });

  it('rows() should replace `-` with styles to string', () => {
    expect(component.rows('1-1')).toEqual('1 <span class="text-gray-500">to</span> 1');
    expect(component.rows('123')).toEqual('123');
  });

  describe('setColumnState()', () => {
    beforeEach(() => {
      component.columnStates.test = { loading: false };
    });

    it('should set column loading to `true`', () => {
      component.setColumnState('test', true);

      expect(component.columnStates.test.loading).toBeTrue();
    });

    it('should add column to columnOrder if state is `true`', () => {
      component.setColumnState('test', true);

      expect(component.columnOrder).toEqual(['test']);
    });

    it('should remove column from columnOrder show to `false` if state is `false`', () => {
      component.columnOrder = ['test'];

      component.setColumnState('test', false);

      expect(component.columnOrder).toEqual([]);
    });

    it('should call updateColumns()', () => {
      const spy = spyOn(component, 'updateColumns' as any);

      component.setColumnState('test', true);

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('columnOrderChanges()', () => {
    it('should set all columns to loading', () => {
      component.columnOrder = ['test', 'test2', 'test3'];
      component.columnStates = {
        test: { loading: false },
        test2: { loading: true },
        test3: { loading: false },
      };

      component.columnOrderChanges({ previousIndex: 0, currentIndex: 1 } as any);

      expect(component.columnStates).toEqual({
        test: { loading: true },
        test2: { loading: true },
        test3: { loading: true },
      });
    });

    it('should reorder columns', () => {
      component.columnOrder = ['test1', 'test2', 'test3', 'test4'];
      component.columnStates = {
        test1: { loading: false },
        test2: { loading: false },
        test3: { loading: false },
        test4: { loading: false },
      };

      component.columnOrderChanges({ previousIndex: 1, currentIndex: 3 } as any);

      expect(component.columnOrder).toEqual(['test1', 'test3', 'test4', 'test2']);
    });

    it('should call updateColumns()', () => {
      component.columnOrder = ['test'];
      component.columnStates = { test: { loading: false } };
      const spy = spyOn(component, 'updateColumns' as any);

      component.columnOrderChanges({ previousIndex: 0, currentIndex: 0 } as any);

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('resetColumns()', () => {
    it('should set columns to `defaultColumns', () => {
      component.columnOrder = ['test123'];

      component.resetColumns();

      expect(component.columnOrder).toBe(component.defaultColumns);
    });

    it('should call updateColumns()', () => {
      const spy = spyOn(component, 'updateColumns' as any);

      component.resetColumns();

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
