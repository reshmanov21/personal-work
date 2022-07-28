export interface Workspace {
  name: string;
  panels: Panel[];
}

export interface Panel {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  chartName: string;
}
