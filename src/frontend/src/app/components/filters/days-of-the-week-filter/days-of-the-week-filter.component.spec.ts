import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DaysOfTheWeekFilterComponent } from './days-of-the-week-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('DaysOfTheWeekFilterComponent', () => {
  let component: DaysOfTheWeekFilterComponent;
  let fixture: ComponentFixture<DaysOfTheWeekFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DaysOfTheWeekFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DaysOfTheWeekFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
