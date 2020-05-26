import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterListComponent } from './filter-list.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('FilterListComponent', () => {
  let component: FilterListComponent;
  let fixture: ComponentFixture<FilterListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [FilterListComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterListComponent);
    component = fixture.componentInstance;

    component.filters = [{ key: 'test', name: 'test', selected: false }];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
