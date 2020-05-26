import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerNumbersFilterComponent } from './customer-numbers-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('CustomerNumbersFilterComponent', () => {
  let component: CustomerNumbersFilterComponent;
  let fixture: ComponentFixture<CustomerNumbersFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CustomerNumbersFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomerNumbersFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
