export interface DataGraph<XType> {
  key: string;
  data: DataPoint<XType>[];
}

export interface DataPoint<XType> {
  x: XType;
  value: number;
}
