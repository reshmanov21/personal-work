import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BrushTimelineComponent } from './brush-timeline.component';

describe('BrushTimelineComponent', () => {
  let component: BrushTimelineComponent;
  let fixture: ComponentFixture<BrushTimelineComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BrushTimelineComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BrushTimelineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
