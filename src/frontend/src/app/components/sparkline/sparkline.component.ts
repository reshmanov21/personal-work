import { Component, OnInit, Input, ViewContainerRef, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-sparkline',
  template: '',
  styles: [
    `
      :host {
        height: 100%;
        display: inline-block;
      }
    `,
  ],
})
export class SparklineComponent implements OnInit, OnDestroy {
  private dataSet = anychart.data.set();
  private chart: anychart.charts.Cartesian;

  @Input()
  public set data(v: (string | number)[][]) {
    this.dataSet.data(v);
  }

  constructor(private viewContainerRef: ViewContainerRef) {}

  ngOnInit(): void {
    this.chart = anychart.line().padding(0, 0, 0, 0).xAxis(false).yAxis(false).tooltip(false);
    this.chart.credits().enabled(false);
    this.chart.line(this.dataSet).normal().stroke('2 #9ae6b4').negativeStroke('2 #feb2b2');
    this.chart.container(this.viewContainerRef.element.nativeElement).draw();
  }

  ngOnDestroy(): void {
    this.chart.dispose();
    this.chart = undefined;
  }
}
