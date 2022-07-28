import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListFilterComponent } from './list-filter.component';
import { FormsModule } from '@angular/forms';
import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { FilterComponent } from '../filter/filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ListFilterComponent', () => {
  let component: ListFilterComponent;
  let fixture: ComponentFixture<ListFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ListFilterComponent, FilterComponent],
      imports: [FormsModule, HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListFilterComponent);
    component = fixture.componentInstance;

    component.list = [];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
