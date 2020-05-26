import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectionsFilterComponent } from './directions-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('DirectionsFilterComponent', () => {
  let component: DirectionsFilterComponent;
  let fixture: ComponentFixture<DirectionsFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DirectionsFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DirectionsFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
