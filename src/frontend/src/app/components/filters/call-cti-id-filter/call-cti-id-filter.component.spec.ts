import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CallCtiIdFilterComponent } from './call-cti-id-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CallCtiIdFilterComponent', () => {
  let component: CallCtiIdFilterComponent;
  let fixture: ComponentFixture<CallCtiIdFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CallCtiIdFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CallCtiIdFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
