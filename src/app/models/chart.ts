import { ChartConfig, ConfigNameValue } from './filters-system';

export const ChartFormatPrefix = 'format.chart';

export interface ChartMetadata {
  [key: string]: string;

  type: string;
  name?: string;
}

export interface ChartExample<DataPoint> {
  metadata: ChartMetadata;
  data?: DataPoint[];
  overrides?: ChartConfig & unknown;
}

export interface Chart<DataPoint> {
  updateMetadata(metadata: ChartMetadata): void;
  updateData(data: DataPoint[]): void;
}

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
        // base64 encoded strings use *= instead of =
        if (/\*=/.test(meta.config_value)) {
          const split = meta.config_value.split('*=');
          chartmeta[split[0]] = atob(split[1]);
        } else {
          const split = meta.config_value.split('=');
          chartmeta[split[0]] = split[1];
        }
      }
    });

  return chartmeta;
}
