import { Component, OnInit, ViewChild } from '@angular/core';
import { KpiChartComponent } from 'src/app/charts/kpi-chart/kpi-chart.component';
import { KpiDesignerComponent } from 'src/app/designers/kpi-designer/kpi-designer.component';
import { MapChartComponent } from 'src/app/charts/map-chart/map-chart.component';
import { MapDesignerComponent } from 'src/app/designers/map-designer/map-designer.component';
import { ComponentType, ComponentPortal } from '@angular/cdk/portal';

@Component({
  selector: 'app-chart-designer',
  templateUrl: './chart-designer.component.html',
  styles: [],
})
export class ChartDesignerComponent implements OnInit {
  KpiDesignerComponent = KpiDesignerComponent;
  MapDesignerComponent = MapDesignerComponent;

  public step = 0;
  public selectedDesigner: ComponentPortal<any>;

  @ViewChild(KpiChartComponent)
  public set kpiExample(v: KpiChartComponent) {
    if (!v) {
      return;
    }

    setTimeout(() => {
      v.updateMetadata(KpiDesignerComponent.ExampleMetadata);
      v.updateData(KpiDesignerComponent.ExampleData);
    }, 0);
  }

  @ViewChild(MapChartComponent)
  public set mapExample(v: MapChartComponent) {
    if (!v) {
      return;
    }

    setTimeout(() => {
      v.updateMetadata(MapDesignerComponent.ExampleMetadata);
      v.updateData(MapDesignerComponent.ExampleData);
    }, 0);
  }

  constructor() {}

  ngOnInit(): void {}

  useChart(type: ComponentType<any>): void {
    this.step = 1;
    this.selectedDesigner = new ComponentPortal(type);
  }
}
