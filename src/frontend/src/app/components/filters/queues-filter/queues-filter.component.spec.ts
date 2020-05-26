import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { QueuesFilterComponent } from './queues-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('QueuesFilterComponent', () => {
  let component: QueuesFilterComponent;
  let fixture: ComponentFixture<QueuesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [QueuesFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(QueuesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
