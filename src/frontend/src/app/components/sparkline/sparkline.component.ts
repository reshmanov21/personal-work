import { Component, OnInit, Input, ViewContainerRef, OnDestroy } from '@angular/core';
import { Sentiment } from 'src/app/models/interaction';

function isSentiment(object: any[]): object is Sentiment[] {
  return 's_no' in object[0];
}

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
  public set data(v: (string | number)[][] | Sentiment[]) {
    if (v && v.length > 0 && isSentiment(v)) {
      this.dataSet.data(v.map((x) => [+x.s_no, +x.s_vl]).sort((a, b) => a[0] - b[0]));
    } else {
      this.dataSet.data(v);
    }
  }

  constructor(private viewContainerRef: ViewContainerRef) {}

  ngOnInit(): void {
    this.chart = anychart.line().padding(0, 0, 0, 0).xAxis(false).yAxis(false).tooltip(false);
    this.chart.credits().enabled(false);
    this.chart.line(this.dataSet).normal().stroke('2 #9ae6b4').negativeStroke('2 #feb2b2');
    this.chart.background().fill("transparent");
    this.chart.container(this.viewContainerRef.element.nativeElement).draw();
  }

  ngOnDestroy(): void {
    this.chart.dispose();
    this.chart = undefined;
  }
}
