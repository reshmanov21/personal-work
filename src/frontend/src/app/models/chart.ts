import { OnDestroy } from '@angular/core';
import { Subject, combineLatest, ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface ChartMetadata {
  [key: string]: string;

  type: string;
  name?: string;
  click_filter?: string;
}

export interface ChartSize {
  w: number;
  h: number;
}

export interface BaseChartDataPoint {
  id: string;
  value: number;
}

export interface ChartWithCustomDataPoint<DataPoint extends BaseChartDataPoint> {
  readonly availableSizes: ChartSize[];

  updateSize(size: ChartSize): void;
  updateMetadata(metadata: ChartMetadata): void;
  updateData(data: DataPoint[]): void;
}

export interface Chart extends ChartWithCustomDataPoint<BaseChartDataPoint> {}

// export abstract class BaseChart<T>
//   implements Chart<T>, OnDestroy {
//   private readonly metadata$ = new ReplaySubject<ChartMetadata>();
//   private readonly data$ = new ReplaySubject<T>();
//   protected readonly destroy$ = new Subject<void>();

//   abstract availableSizes: ChartSize[];

//   protected chartUpdate = combineLatest([this.metadata$, this.data$]);

//   updateMetadata(metadata: ChartMetadata): void {
//     this.metadata$.next(metadata);
//   }

//   updateData(data: T): void {
//     this.data$.next(data);
//   }

//   ngOnDestroy(): void {
//     this.metadata$.complete();
//     this.data$.complete();
//     this.destroy$.next();
//     this.destroy$.complete();
//   }
// }
