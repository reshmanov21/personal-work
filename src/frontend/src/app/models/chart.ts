import { ConfigNameValue, Overrides, ChartConfig } from '../services/chart.service';
import { Filters } from './filters';

export interface ChartMetadata {
  [key: string]: string;

  type: string;
  name?: string;
}

export interface ChartSize {
  w: number;
  h: number;
}

export interface CommonChartDataPoint {
  id: string;
  value: number;
}

export interface ChartExample {
  metadata: ChartMetadata;
  data?: CommonChartDataPoint[];
  overrides?: Overrides;
}

export interface BaseChart<DataPoint> {
  readonly availableSizes: ChartSize[];

  updateSize(size: ChartSize): void;
  updateMetadata(metadata: ChartMetadata): void;
  updateData(data: DataPoint[]): void;
}

export interface Chart extends BaseChart<CommonChartDataPoint> {}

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
