import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CallRecordingIdFilterComponent } from './call-recording-id-filter.component';

describe('CallRecordingIdFilterComponent', () => {
  let component: CallRecordingIdFilterComponent;
  let fixture: ComponentFixture<CallRecordingIdFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CallRecordingIdFilterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CallRecordingIdFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
