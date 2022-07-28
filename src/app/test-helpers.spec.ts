import { ElementRef } from '@angular/core';

export function testChartContainers(
  tests: {
    name: string;
    setChart: (chartMock: any) => void;
    setContainer: (container: any) => void;
  }[]
): void {
  describe('chart containers', () => {
    let chartMock: { container: jasmine.Spy; draw: jasmine.Spy };

    beforeEach(() => {
      chartMock = {
        container: jasmine.createSpy(),
        draw: jasmine.createSpy(),
      };

      chartMock.container.and.returnValue(chartMock);
      chartMock.draw.and.returnValue(chartMock);
    });

    tests.forEach((test) => {
      describe(test.name, () => {
        beforeEach(() => {
          test.setChart(chartMock);
        });

        it('should set chart container and call draw() when element set', () => {
          const elementMock: ElementRef = { nativeElement: {} };
          test.setContainer(elementMock);

          expect(chartMock.container).toHaveBeenCalledWith(elementMock.nativeElement);
          expect(chartMock.draw).toHaveBeenCalled();
        });

        it('should not call anything if container is cleared', () => {
          test.setContainer(undefined);

          expect(chartMock.container).toHaveBeenCalledTimes(0);
          expect(chartMock.draw).toHaveBeenCalledTimes(0);
        });
      });
    });
  });
}
