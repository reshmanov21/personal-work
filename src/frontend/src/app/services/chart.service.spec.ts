import { ChartService, isChartError, isChartWarning, isChartPageData } from './chart.service';

describe('ChartService', () => {
  let service: ChartService;

  beforeEach(() => {
    service = new ChartService({} as any, {} as any);
  });

  describe('isChartError()', () => {
    it('should return `true` if chart result has `Chart_Api_Error` property', () => {
      expect(isChartError({ Chart_Api_Error: 'test' })).toBeTrue();
    });

    it('should return `false` if chart result does not have `Chart_Api_Error` property', () => {
      expect(isChartError({ something: 'test' })).toBeFalse();
    });
  });

  describe('isChartWarning()', () => {
    it('should return `true` if chart result has `Chart_Api_Warning` property', () => {
      expect(isChartWarning({ Chart_Api_Warning: 'test' })).toBeTrue();
    });

    it('should return `false` if chart result does not have `Chart_Api_Warning` property', () => {
      expect(isChartWarning({ something: 'test' })).toBeFalse();
    });
  });

  describe('isChartPageData()', () => {
    it('should return `true` if chart result has `page` property', () => {
      expect(isChartPageData({ page: 'test' })).toBeTrue();
    });

    it('should return `false` if chart result does not have `page` property', () => {
      expect(isChartPageData({ something: 'test' })).toBeFalse();
    });
  });

  describe('getChart()', () => {
    it('should return cached chart if chartId already exists in cache', () => {
      // tslint:disable-next-line: no-string-literal
      service['_chart$'] = { test: 'test' as any };

      expect(service.getChart('test')).toEqual('test' as any);
    });
  });
});
