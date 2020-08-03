import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FilterPortalComponent } from './filter-portal.component';

describe('FilterPortalComponent', () => {
  let component: FilterPortalComponent;
  let fixture: ComponentFixture<FilterPortalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FilterPortalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
