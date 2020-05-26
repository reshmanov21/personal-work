import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegionsFilterComponent } from './regions-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('RegionsFilterComponent', () => {
  let component: RegionsFilterComponent;
  let fixture: ComponentFixture<RegionsFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [RegionsFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegionsFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
