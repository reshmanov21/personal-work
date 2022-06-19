import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { KpiDesignerComponent } from './kpi-designer.component';

describe('KpiDesignerComponent', () => {
  let component: KpiDesignerComponent;
  let fixture: ComponentFixture<KpiDesignerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ KpiDesignerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(KpiDesignerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
