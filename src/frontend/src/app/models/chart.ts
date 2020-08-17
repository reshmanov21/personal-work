import { ConfigNameValue, Overrides, ChartConfig } from '../services/chart.service';
import { Filters } from './filters';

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

export interface ChartExample {
  metadata: ChartMetadata;
  data?: BaseChartDataPoint[];
  overrides?: Overrides;
}

export interface ChartWithCustomDataPoint<DataPoint extends BaseChartDataPoint> {
  readonly availableSizes: ChartSize[];

  updateSize(size: ChartSize): void;
  updateMetadata(metadata: ChartMetadata): void;
  updateData(data: DataPoint[]): void;
}

export interface Chart extends ChartWithCustomDataPoint<BaseChartDataPoint> {}

export interface Designer {
  updateChartExample(config: ChartConfig): void;
}

export function parseMetadata(config: ConfigNameValue[]): ChartMetadata {
  const chartmeta: ChartMetadata = {
    name: config.find((x) => x.config_item === 'chart_name').config_value as string,
    type: 'chart type not set in metadata',
  };

  config
    .filter((x) => x.config_item === 'chart_type')
    .forEach((meta) => {
      if (typeof meta.config_value === 'string') {
        const split = meta.config_value.split('=');
        chartmeta[split[0]] = split[1];
      }
    });

  return chartmeta;
}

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
