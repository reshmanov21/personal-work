import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CartesianChartComponent } from './cartesian-chart.component';

describe('CartesianChartComponent', () => {
  let component: CartesianChartComponent;
  let fixture: ComponentFixture<CartesianChartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CartesianChartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CartesianChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
