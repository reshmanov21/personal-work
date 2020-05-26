import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SitesFilterComponent } from './sites-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SitesFilterComponent', () => {
  let component: SitesFilterComponent;
  let fixture: ComponentFixture<SitesFilterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SitesFilterComponent],
      imports: [HttpClientTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SitesFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
