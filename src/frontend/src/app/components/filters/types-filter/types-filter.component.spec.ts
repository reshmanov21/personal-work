import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TypesFilterComponent } from './types-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('TypesFilterComponent', () => {
  let component: TypesFilterComponent;
  let fixture: ComponentFixture<TypesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TypesFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TypesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
