import { Component, OnInit, ViewChild } from '@angular/core';
import { KpiChartComponent } from 'src/app/charts/kpi-chart/kpi-chart.component';
import { ChartMetadata, BaseChartDataPoint } from 'src/app/models/chart';

@Component({
  selector: 'app-kpi-designer',
  templateUrl: './kpi-designer.component.html',
  styles: [],
})
export class KpiDesignerComponent implements OnInit {
  public static ExampleMetadata: ChartMetadata = {
    type: 'kpi',
    'format.compare': 'absolute',
    'format.style': 'arrow',
    'format.comparison': 'gt',
    'absolute.comparison': '100',
  };

  public static ExampleData: BaseChartDataPoint[] = [{ id: undefined, value: 80 }];

  constructor() {}

  ngOnInit(): void {}
}
