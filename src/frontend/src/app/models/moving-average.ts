import { DataPoint } from './data-point';
import { AxisDomain } from 'd3';

export function movingAverage(
  d: DataPoint<AxisDomain>[],
  numberOfDataPoints: number
): { x: AxisDomain; value: number }[] {
  return d.map((row: DataPoint<AxisDomain>, index: number, array: DataPoint<AxisDomain>[]) => {
    const start = Math.max(0, index - numberOfDataPoints);
    const end = index;
    const subset = array.slice(start, end + 1);
    const sum = subset.reduce((a, b) => a + b.value, 0);
    return {
      x: row.x,
      value: sum / subset.length,
    };
  });
}
