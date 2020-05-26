import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SummaryComponent } from './summary.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

describe('SummaryComponent', () => {
  let component: SummaryComponent;
  let fixture: ComponentFixture<SummaryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SummaryComponent],
      imports: [HttpClientTestingModule, FontAwesomeModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('percent()', () => {
    it('shoud return `0%` if value is undefined', () => {
      expect(component.percent(undefined)).toEqual('0%');
    });

    it('should calculate percentage for summary', () => {
      expect(component.percent({ filter_records: 10, total_records: 100 } as any)).toEqual('10%');
    });

    it('should round percentage for summary for odd numbers', () => {
      expect(component.percent({ filter_records: 11, total_records: 54 } as any)).toEqual('20%');
    });
  });
});
