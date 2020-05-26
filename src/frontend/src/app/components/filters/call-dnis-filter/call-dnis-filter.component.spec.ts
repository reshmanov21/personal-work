import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CallDnisFilterComponent } from './call-dnis-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CallDnisFilterComponent', () => {
  let component: CallDnisFilterComponent;
  let fixture: ComponentFixture<CallDnisFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CallDnisFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CallDnisFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
