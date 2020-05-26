import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CallXucIdFilterComponent } from './call-xuc-id-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CallXucIdFilterComponent', () => {
  let component: CallXucIdFilterComponent;
  let fixture: ComponentFixture<CallXucIdFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CallXucIdFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CallXucIdFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
