import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HeatlineChartComponent } from './heatline-chart.component';

describe('HeatlineChartComponent', () => {
  let component: HeatlineChartComponent;
  let fixture: ComponentFixture<HeatlineChartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ HeatlineChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HeatlineChartComponent);
    component = fixture.componentInstance;

    component.data = [{ x: 0, value: 0 }];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
