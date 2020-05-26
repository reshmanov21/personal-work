import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  FormsModule,
  ReactiveFormsModule,
  FormArray,
  FormControl,
  FormGroup,
} from '@angular/forms';

import { AlertComponent } from 'src/app/components/alert/alert.component';
import { cold } from 'jasmine-marbles';
import { ReplaySubject } from 'rxjs';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { BiAdvancedViewComponent } from './bi-advanced-view.component';

import moment from 'moment';

describe('BiAdvancedViewComponent', () => {
  let component: BiAdvancedViewComponent;
  let fixture: ComponentFixture<BiAdvancedViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [BiAdvancedViewComponent, AlertComponent],
      imports: [HttpClientTestingModule, FontAwesomeModule, FormsModule, ReactiveFormsModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiAdvancedViewComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.importError).toBeFalsy();
    expect(component.pastetext).toBeFalsy();
    expect(component.history.length).toEqual(0);
    expect(component.autoHistory).toBeTrue();
    expect(component.autoDraw).toBeTrue();
    expect(component.keys.length).toEqual(0);
    expect(component.chartTypes).toEqual(['none', 'bar', 'column', 'line', 'treemap']);
    expect(component.stackModes).toEqual(['none', 'value', 'percent']);
    expect(component.legendLayouts).toEqual([
      'horizontal',
      'vertical',
      'horizontal-expandable',
      'vertical-expandable',
    ]);
    expect(component.legendPositions).toEqual(['top', 'bottom', 'right', 'left']);
    expect(component.legendAlignments).toEqual(['center', 'top', 'bottom', 'right', 'left']);
    expect(component.xAxis).toBeFalse();
    expect(component.yAxis).toBeFalse();
    expect(component.sortOn).toBeUndefined();
    expect(component.sortAscending).toBeTrue();
    expect(component.showLegend).toBeFalse();
    expect(component.legendLayout).toEqual('horizontal');
    expect(component.legendPosition).toEqual('top');
    expect(component.legendAlignment).toEqual('center');
    expect(component.x).toBeUndefined();
    expect(component.y).toBeUndefined();
    expect(component.group).toBeUndefined();
    expect(component.chartType).toEqual('none');
    expect(component.stackMode).toEqual('none');
    expect(component.canSetStack).toBeFalse();
    expect(component.canSetGroup).toBeTrue();
    expect(component.chartInStableState).toBeFalse();
  });

  it('xAxis should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.xAxis = true;

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('yAxis should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.yAxis = true;

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('sortOn should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.sortOn = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('sortAscending should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.sortAscending = true;

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('showLegend should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.showLegend = true;

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('legendLayout should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.legendLayout = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('legendPosition should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.legendPosition = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('legendAlignment should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.legendAlignment = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('x should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.x = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('y should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.y = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('group should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.group = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe('chartType', () => {
    it('chartType should reset group if type is `treemap`', () => {
      component.group = 'test';

      component.chartType = 'treemap';

      expect(component.group).toBeUndefined();
    });

    it('chartType should reset group if type is `treemap`', () => {
      component.stackMode = 'test';

      component.chartType = 'treemap';

      expect(component.stackMode).toEqual('none');
    });

    it('should call calcCharts() when set', () => {
      const spy = spyOn(component, 'calcCharts');

      component.chartType = 'test';

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('stackMode should call calcCharts() when set', () => {
    const spy = spyOn(component, 'calcCharts');

    component.stackMode = 'test';

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('calcQueue should emit if calcCharts() is called', () => {
    // tslint:disable-next-line: no-string-literal
    const spy = spyOn(component['calcQueue'], 'emit');

    component.calcCharts();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  describe('component initialisation', () => {
    it('should get history from localStorage', () => {
      const spy = spyOn(localStorage, 'getItem');

      fixture.detectChanges();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('bi_values');
    });

    it('should set importError to error if stored history is invalid', () => {
      const spy = spyOn(localStorage, 'getItem').and.returnValue(
        '{"test": "invalid history array"}'
      );

      fixture.detectChanges();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith('bi_values');
      expect(component.importError).toContain('Failed to load history:');
    });

    it('should parse set history if localStorage contains valid history', () => {
      spyOn(localStorage, 'getItem').and.returnValue(
        '[{"when":"1000-10-10","value":"test123","star":true}]'
      );

      fixture.detectChanges();

      expect(component.history).toEqual([{ when: '1000-10-10', value: 'test123', star: true }]);
    });

    it('should sort loaded history from localStorage', () => {
      spyOn(localStorage, 'getItem').and.returnValue(
        '[{"when":"1000-10-10","value":"should be second","star":true},{"when":"2000-10-10","value":"should be first","star":true}]'
      );

      fixture.detectChanges();

      expect(component.history).toEqual([
        { when: '2000-10-10', value: 'should be first', star: true },
        { when: '1000-10-10', value: 'should be second', star: true },
      ]);
    });

    it('should initialise dimensions from loaded history', () => {
      spyOn(localStorage, 'getItem').and.returnValue(
        '[{"when":"1000-10-10","value":{"dimensions":["d1", "d2"]},"star":true}]'
      );

      fixture.detectChanges();

      expect(component.dimensions.length).toEqual(2);
    });

    it('should initialise attributes from loaded history', () => {
      spyOn(localStorage, 'getItem').and.returnValue(
        '[{"when":"1000-10-10","value":{"attributes":["d1", "d2"]},"star":true}]'
      );

      fixture.detectChanges();

      expect(component.attributes.length).toEqual(2);
    });

    it('should initialise functions from loaded history', () => {
      spyOn(localStorage, 'getItem').and.returnValue(
        '[{"when":"1000-10-10","value":{"functions":["d1", "d2"]},"star":true}]'
      );

      fixture.detectChanges();

      expect(component.functions.length).toEqual(2);
    });

    it('should initialise sortOrders from loaded history', () => {
      spyOn(localStorage, 'getItem').and.returnValue(
        '[{"when":"1000-10-10","value":{"sortOrders":["d1", "d2"]},"star":true}]'
      );

      fixture.detectChanges();

      expect(component.sortOrders.length).toEqual(2);
    });
  });

  describe('downloadChart()', () => {
    it('should call saveAsPng() on chart if exists', () => {
      const chart = { saveAsPng: jasmine.createSpy('chartSaveAsPng') };
      // tslint:disable-next-line: no-string-literal
      component['chart'] = chart as any;

      component.downloadChart();

      // tslint:disable-next-line: no-string-literal
      expect(chart.saveAsPng).toHaveBeenCalledTimes(1);
    });

    it('should not call saveAsPng() if no chart exists', () => {
      // tslint:disable-next-line: no-string-literal
      component['chart'] = undefined;

      component.downloadChart();

      expect().nothing();
    });
  });

  describe('draw()', () => {
    it('should call draw() on chart if exists', () => {
      const chart = { draw: jasmine.createSpy('chartDraw') };
      // tslint:disable-next-line: no-string-literal
      component['chart'] = chart as any;

      component.draw();

      // tslint:disable-next-line: no-string-literal
      expect(chart.draw).toHaveBeenCalledTimes(1);
    });

    it('should not call draw() if no chart exists', () => {
      // tslint:disable-next-line: no-string-literal
      component['chart'] = undefined;

      component.draw();

      expect().nothing();
    });
  });

  describe('startInHistory()', () => {
    it('should push new item to the front of history with star', () => {
      const spy = spyOn(component.history, 'unshift');
      component.form = { value: 'test123' } as any;

      component.starInHistory();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        when: jasmine.any(String) as any,
        value: 'test123',
        star: true,
      });
    });

    it('should push new item to the front of history with star', () => {
      const spy = spyOn(localStorage, 'setItem');
      component.form = { value: 'test123' } as any;

      jasmine.clock().mockDate(moment('1000-10-10T10:10:10.000Z').toDate());

      component.starInHistory();

      jasmine.clock().uninstall();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        'bi_values',
        '[{"when":"1000-10-10T10:10:10.000Z","value":"test123","star":true}]'
      );
    });
  });

  describe('setHistoryFromText()', () => {
    it('should push new item to front of history', () => {
      const spy = spyOn(component.history, 'unshift');
      component.pastetext = '{"test": true}';

      component.setHisoryFromText();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        when: jasmine.any(String) as any,
        star: false,
        value: { test: true },
      });
    });

    it('should save new item to localStorage', () => {
      const spy = spyOn(localStorage, 'setItem');
      component.pastetext = '{"test": true}';

      jasmine.clock().mockDate(moment('1000-10-10T10:10:10.000Z').toDate());

      component.setHisoryFromText();

      jasmine.clock().uninstall();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        'bi_values',
        '[{"when":"1000-10-10T10:10:10.000Z","star":false,"value":{"test":true}}]'
      );
    });

    it('should call setFromHistory', () => {
      const spy = spyOn(component, 'setFromHistory');
      component.pastetext = '{"test": true}';

      component.setHisoryFromText();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        when: jasmine.any(String) as any,
        star: false,
        value: { test: true },
      });
    });

    it('should set importError if pastetext fails to parse', () => {
      component.pastetext = 'shouldfail';

      component.setHisoryFromText();

      expect(component.importError).toContain('Unexpected token');
    });

    it('should return and not import set history if pastetext is falsy', () => {
      const spy = spyOn(JSON, 'parse');
      component.pastetext = '';

      component.setHisoryFromText();

      expect(spy).toHaveBeenCalledTimes(0);
    });
  });

  describe('run()', () => {
    it('should add latest history item to begining', () => {
      const spy = spyOn(component.history, 'unshift');
      component.form = { value: 'test123' } as any;

      component.run();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        when: jasmine.any(String) as any,
        value: 'test123',
        star: false,
      });
    });

    it('should not add latest history item to begining if serialised value is equal', () => {
      const spy = spyOn(component.history, 'unshift');
      const stringifySpy = spyOn(JSON, 'stringify').and.callThrough();
      component.history = [{ value: 'test123' }] as any;
      component.form = { value: 'test123' } as any;

      component.run();

      expect(spy).toHaveBeenCalledTimes(0);
      expect(stringifySpy).toHaveBeenCalledTimes(2);

      expect(stringifySpy.calls.allArgs()).toEqual([['test123'], ['test123']]);
    });

    it('should set localStorage bi_values to serialised history', () => {
      const spy = spyOn(localStorage, 'setItem');
      component.form = { value: 'test123' } as any;

      jasmine.clock().mockDate(moment('1000-10-10T10:10:10.000Z').toDate());
      component.run();
      jasmine.clock().uninstall();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        'bi_values',
        '[{"when":"1000-10-10T10:10:10.000Z","value":"test123","star":false}]'
      );
    });

    it('should push an update to pageUpdates$', () => {
      // tslint:disable-next-line: no-string-literal
      component['pageUpdates$'] = new ReplaySubject<any>();
      component.form = { value: { page: 123, pageSize: 999 } } as any;

      const expected = cold('a', { a: { page: 123, pageSize: 999 } });

      component.run();

      // tslint:disable-next-line: no-string-literal
      expect(component['pageUpdates$']).toBeObservable(expected);
    });

    it('should push an update to overrideUpdates$', () => {
      // tslint:disable-next-line: no-string-literal
      component['overrideUpdates$'] = new ReplaySubject<any>();
      component.form = {
        value: { attributes: 'a', dimensions: 'd', functions: 'f', sortOrders: 's' },
      } as any;

      const expected = cold('a', {
        a: {
          chart_config: [
            {
              config_item: 'attribute_list',
              config_value: 'a',
            },
            { config_item: 'dimension_list', config_value: 'd' },
            { config_item: 'function_list', config_value: 'f' },
            { config_item: 'sort_order', config_value: 's' },
          ],
          user_filters: [],
        },
      });

      component.run();

      // tslint:disable-next-line: no-string-literal
      expect(component['overrideUpdates$']).toBeObservable(expected);
    });
  });

  describe('history', () => {
    describe('setFromHistory()', () => {
      beforeEach(() => {
        component.form = new FormGroup({ page: new FormControl(0), pageSize: new FormControl(0) });

        component.dimensions = new FormArray([]);
        component.attributes = new FormArray([]);
        component.functions = new FormArray([]);
        component.sortOrders = new FormArray([]);
      });

      it('should set page and pageSize values', () => {
        const setValueSpy = jasmine.createSpy();
        const getSpy = spyOn(component.form, 'get').and.returnValue({
          setValue: setValueSpy,
        } as any);

        component.setFromHistory({ value: { page: 123, pageSize: 999 } } as any);

        expect(getSpy).toHaveBeenCalledTimes(2);
        expect(getSpy.calls.allArgs()).toEqual([['page'], ['pageSize']]);

        expect(setValueSpy).toHaveBeenCalledTimes(2);
        expect(setValueSpy.calls.allArgs()).toEqual([[123], [999]]);
      });

      it('should clear dimensions', () => {
        const spy = spyOn(component.dimensions, 'clear');
        component.setFromHistory({ value: {} } as any);

        expect(spy).toHaveBeenCalledTimes(1);
      });

      it('should clear attributes', () => {
        const spy = spyOn(component.attributes, 'clear');
        component.setFromHistory({ value: {} } as any);

        expect(spy).toHaveBeenCalledTimes(1);
      });

      it('should clear functions', () => {
        const spy = spyOn(component.functions, 'clear');
        component.setFromHistory({ value: {} } as any);

        expect(spy).toHaveBeenCalledTimes(1);
      });

      it('should clear sortOrders', () => {
        const spy = spyOn(component.sortOrders, 'clear');
        component.setFromHistory({ value: {} } as any);

        expect(spy).toHaveBeenCalledTimes(1);
      });

      it('should set dimensions from history', () => {
        const spy = spyOn(component.dimensions, 'push');
        component.setFromHistory({ value: { dimensions: ['d1', 'd2'] } } as any);

        expect(spy).toHaveBeenCalledTimes(2);

        const args = spy.calls.allArgs();

        expect(args[0][0].value).toEqual('d1');
        expect(args[1][0].value).toEqual('d2');
      });

      it('should set attributes from history', () => {
        const spy = spyOn(component.attributes, 'push');
        component.setFromHistory({ value: { attributes: ['a1', 'a2'] } } as any);

        expect(spy).toHaveBeenCalledTimes(2);

        const args = spy.calls.allArgs();

        expect(args[0][0].value).toEqual('a1');
        expect(args[1][0].value).toEqual('a2');
      });

      it('should set functions from history', () => {
        const spy = spyOn(component.functions, 'push');
        component.setFromHistory({ value: { functions: ['h1', 'h2'] } } as any);

        expect(spy).toHaveBeenCalledTimes(2);

        const args = spy.calls.allArgs();

        expect(args[0][0].value).toEqual('h1');
        expect(args[1][0].value).toEqual('h2');
      });

      it('should set sortOrders from history', () => {
        const spy = spyOn(component.sortOrders, 'push');
        component.setFromHistory({ value: { sortOrders: ['s1', 's2'] } } as any);

        expect(spy).toHaveBeenCalledTimes(2);

        const args = spy.calls.allArgs();

        expect(args[0][0].value).toEqual('s1');
        expect(args[1][0].value).toEqual('s2');
      });
    });

    describe('clearHistory()', () => {
      it('should set history to empty array', () => {
        component.history = ['test'] as any;
        component.clearHistory();

        expect(component.history.length).toEqual(0);
      });

      it('should remove bi_values from local storage', () => {
        const spy = spyOn(localStorage, 'removeItem');
        component.clearHistory();

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith('bi_values');
      });
    });

    describe('removeHistoryItem()', () => {
      it('should remove the item from storage', () => {
        const spy = spyOn(localStorage, 'setItem');
        const history = ['testone', 'testtwo', 'testthree'];
        component.history = history as any;

        component.removeHistoryItem('testone' as any);

        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith('bi_values', JSON.stringify(history));
      });

      it('should remove the item from history object', () => {
        const history = ['testone', 'testtwo', 'testthree'];
        const spy = spyOn(history, 'splice').and.callThrough();
        component.history = history as any;

        component.removeHistoryItem('testone' as any);

        expect(component.history.length).toEqual(2);
        expect(spy).toHaveBeenCalledWith(0, 1);
      });

      it('should not do anything if item not found in history', () => {
        const spy = spyOn(localStorage, 'setItem');
        component.history = ['testone', 'testtwo', 'testthree'] as any;

        component.removeHistoryItem('fake test item' as any);

        expect(spy).toHaveBeenCalledTimes(0);
      });
    });
  });

  describe('dimensions', () => {
    it('addDimension() should add a dimension', () => {
      component.dimensions = new FormArray([]);

      component.addDimension();

      expect(component.dimensions.length).toEqual(1);
    });

    it('removeDimension() should remove dimension', () => {
      const dimensions = new FormArray([new FormControl('test')]);
      component.dimensions = dimensions;

      component.removeDimension(0);

      expect(dimensions.length).toEqual(0);
      expect(component.dimensions.length).toEqual(0);
    });
  });

  describe('attributes', () => {
    it('addAttribute() should add an attribute', () => {
      component.attributes = new FormArray([]);

      component.addAttribute();

      expect(component.attributes.length).toEqual(1);
    });

    it('removeAttribute() should remove attribute', () => {
      const attributes = new FormArray([new FormControl('test')]);
      component.attributes = attributes;

      component.removeAttribute(0);

      expect(attributes.length).toEqual(0);
      expect(component.attributes.length).toEqual(0);
    });
  });

  describe('functions', () => {
    it('addFunction() should add a function', () => {
      component.functions = new FormArray([]);

      component.addFunction();

      expect(component.functions.length).toEqual(1);
    });

    it('removeFunction() should remove function', () => {
      const functions = new FormArray([new FormControl('test')]);
      component.functions = functions;

      component.removeFunction(0);

      expect(functions.length).toEqual(0);
      expect(component.functions.length).toEqual(0);
    });
  });

  describe('sortOrders', () => {
    it('addSortOrder() should add a sort order', () => {
      component.sortOrders = new FormArray([]);

      component.addSortOrder();

      expect(component.sortOrders.length).toEqual(1);
    });

    it('removeShortOrder() should remove sort order', () => {
      const sortOrders = new FormArray([new FormControl('test')]);
      component.sortOrders = sortOrders;

      component.removeSortOrder(0);

      expect(sortOrders.length).toEqual(0);
      expect(component.sortOrders.length).toEqual(0);
    });
  });
});
