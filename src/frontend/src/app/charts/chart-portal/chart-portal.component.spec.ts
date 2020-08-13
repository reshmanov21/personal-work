import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartPortalComponent } from './chart-portal.component';

describe('ChartPortalComponent', () => {
  let component: ChartPortalComponent;
  let fixture: ComponentFixture<ChartPortalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChartPortalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChartPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
