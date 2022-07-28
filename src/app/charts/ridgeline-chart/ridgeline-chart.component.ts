import { Component, OnInit, ElementRef, Input } from '@angular/core';
import { DataGraph } from 'src/app/models/data-point';

import { AxisDomain } from 'd3';
import * as d3 from 'd3';

@Component({
  selector: 'app-ridgeline-chart',
  template: ``,
  styles: [],
})
export class RidgelineChartComponent implements OnInit {
  @Input()
  public data: DataGraph<number>[];

  @Input()
  public yDomain: [number, number];

  @Input()
  public margin: { top: number; right: number; bottom: number; left: number } = {
    top: 60,
    right: 30,
    bottom: 20,
    left: 110,
  };

  constructor(private element: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    if (!this.data) {
      throw new Error('Cannot render chat without `data` being set. `data` is a required input.');
    }

    if (!this.yDomain) {
      throw new Error(
        'Cannot render chat without `yDomain` being set. `yDomain` is a required input.'
      );
    }

    // set the dimensions and margins of the graph
    const width = 460 - this.margin.left - this.margin.right;
    const height = 400 - this.margin.top - this.margin.bottom;

    // append the svg object to the body of the page
    const svg = d3
      .select(this.element.nativeElement)
      .append('svg')
      .attr('width', width + this.margin.left + this.margin.right)
      .attr('height', height + this.margin.top + this.margin.bottom)
      .append('g')
      .attr('transform', 'translate(' + this.margin.left + ',' + this.margin.top + ')');

    // Add X axis
    const x = d3
      .scaleLinear()
      .domain(d3.extent(this.data[0].data.map((d) => d.x)))
      .range([0, width]);

    svg
      .append('g')
      .attr('transform', 'translate(0,' + height + ')')
      .call(d3.axisBottom(x));

    // Create a Y scale for densities
    const y = d3.scaleLinear().domain(this.yDomain).range([0, -30]);

    // Create the Y axis for names
    const yName = d3
      .scaleBand()
      .domain(this.data.map((d) => d.key))
      .range([0, height])
      .paddingInner(1);
    svg.append('g').call(d3.axisLeft(yName));

    const allDensity: { key: string; density: [AxisDomain, number][] }[] = [];

    this.data.forEach((graph) => {
      allDensity.push({
        key: graph.key,
        density: graph.data.sort((a, b) => a.x - b.x).map((d) => [d.x, d.value]),
      });
    });

    const line = d3
      .line()
      .curve(d3.curveBasis)
      .x((d) => x(d[0]))
      .y((d) => y(d[1]));

    // Add areas
    svg
      .selectAll('areas')
      .data(allDensity)
      .enter()
      .append('path')
      .attr('transform', (d) => 'translate(0,' + yName(d.key) + ')')
      .datum((d) => d.density)
      .attr('fill', '#69b3a2')
      .attr('stroke', '#000')
      .attr('stroke-width', 1)
      .attr('d', line);
  }
}
