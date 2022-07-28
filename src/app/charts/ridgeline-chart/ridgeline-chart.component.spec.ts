import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RidgelineChartComponent } from './ridgeline-chart.component';

describe('RidgelineChartComponent', () => {
  let component: RidgelineChartComponent;
  let fixture: ComponentFixture<RidgelineChartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [RidgelineChartComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RidgelineChartComponent);
    component = fixture.componentInstance;

    component.data = [{ key: 'test', data: [{ x: 0, value: 0 }] }];
    component.yDomain = [0, 0];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
