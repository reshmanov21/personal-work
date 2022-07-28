import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AnychartComponent } from './anychart.component';

describe('AnychartComponent', () => {
  let component: AnychartComponent;
  let fixture: ComponentFixture<AnychartComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AnychartComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AnychartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
