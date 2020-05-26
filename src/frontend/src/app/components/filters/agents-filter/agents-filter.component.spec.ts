import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentsFilterComponent } from './agents-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('AgentsFilterComponent', () => {
  let component: AgentsFilterComponent;
  let fixture: ComponentFixture<AgentsFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AgentsFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AgentsFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
