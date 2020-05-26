import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SentimentFilterComponent } from './sentiment-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SentimentFilterComponent', () => {
  let component: SentimentFilterComponent;
  let fixture: ComponentFixture<SentimentFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SentimentFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SentimentFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
