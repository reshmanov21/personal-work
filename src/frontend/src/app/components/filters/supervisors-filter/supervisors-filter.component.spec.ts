import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SupervisorsFilterComponent } from './supervisors-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SupervisorsComponent', () => {
  let component: SupervisorsFilterComponent;
  let fixture: ComponentFixture<SupervisorsFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SupervisorsFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SupervisorsFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
