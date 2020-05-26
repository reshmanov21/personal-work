import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BusinessLinesFilterComponent } from './business-lines-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('BusinessLinesFilterComponent', () => {
  let component: BusinessLinesFilterComponent;
  let fixture: ComponentFixture<BusinessLinesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [BusinessLinesFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BusinessLinesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
