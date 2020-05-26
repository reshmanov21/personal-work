import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MotivesFilterComponent } from './motives-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FilterComponent } from 'src/app/layout/filters/filter/filter.component';

describe('MotivesFilterComponent', () => {
  let component: MotivesFilterComponent;
  let fixture: ComponentFixture<MotivesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [MotivesFilterComponent, FilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MotivesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
