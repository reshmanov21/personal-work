import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CallAniFilterComponent } from './call-ani-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CallAniFilterComponent', () => {
  let component: CallAniFilterComponent;
  let fixture: ComponentFixture<CallAniFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CallAniFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CallAniFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
