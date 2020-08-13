import { Component, OnInit } from '@angular/core';
import { ChartMetadata, BaseChartDataPoint } from 'src/app/models/chart';

@Component({
  selector: 'app-map-designer',
  templateUrl: './map-designer.component.html',
  styles: [],
})
export class MapDesignerComponent implements OnInit {
  public static ExampleMetadata: ChartMetadata = {
    type: 'map',
    map: 'united_states_of_america',
  };

  public static ExampleData: BaseChartDataPoint[] = [
    { id: 'Alabama', value: 6227 },
    { id: 'Alaska', value: 204 },
    { id: 'Arizona', value: 42665 },
    { id: 'Arkansas', value: 5030 },
    { id: 'California', value: 9413 },
    { id: 'Colorado', value: 30814 },
    { id: 'Connecticut', value: 326 },
    { id: 'Delaware', value: 62 },
    { id: 'District of Columbia', value: 161 },
    { id: 'Florida', value: 28527 },
    { id: 'Georgia', value: 1721 },
    { id: 'Hawaii', value: 311 },
    { id: 'Idaho', value: 9457 },
    { id: 'Illinois', value: 3312 },
    { id: 'Indiana', value: 4541 },
    { id: 'Iowa', value: 13375 },
    { id: 'Kansas', value: 1990 },
    { id: 'Kentucky', value: 438 },
    { id: 'Louisiana', value: 2771 },
    { id: 'Maine', value: 139 },
    { id: 'Maryland', value: 673 },
    { id: 'Massachusetts', value: 1267 },
    { id: 'Michigan', value: 3011 },
    { id: 'Minnesota', value: 21084 },
    { id: 'Mississippi', value: 483 },
    { id: 'Missouri', value: 12802 },
    { id: 'Montana', value: 3671 },
    { id: 'National', value: 120282 },
    { id: 'Nebraska', value: 10710 },
    { id: 'Nevada', value: 14656 },
    { id: 'New Hampshire', value: 182 },
    { id: 'New Jersey', value: 3123 },
    { id: 'New Mexico', value: 12871 },
    { id: 'New York', value: 7503 },
    { id: 'North Carolina', value: 19821 },
    { id: 'North Dakota', value: 1296 },
    { id: 'Ohio', value: 6134 },
    { id: 'Oklahoma', value: 592 },
    { id: 'Oregon', value: 14734 },
    { id: 'Pennsylvania', value: 4748 },
    { id: 'Rhode Island', value: 110 },
    { id: 'South Carolina', value: 2702 },
    { id: 'South Dakota', value: 1740 },
    { id: 'Tennessee', value: 2838 },
    { id: 'Texas', value: 10858 },
    { id: 'Utah', value: 10969 },
    { id: 'Vermont', value: 69 },
    { id: 'Virginia', value: 7198 },
    { id: 'Washington', value: 24553 },
    { id: 'West Virginia', value: 131 },
    { id: 'Wisconsin', value: 6473 },
    { id: 'Wyoming', value: 1871 },
  ];

  constructor() {}

  ngOnInit(): void {}
}
