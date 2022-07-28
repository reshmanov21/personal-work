import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartExportComponent } from './chart-export.component';

describe('ChartExportComponent', () => {
  let component: ChartExportComponent;
  let fixture: ComponentFixture<ChartExportComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChartExportComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChartExportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
