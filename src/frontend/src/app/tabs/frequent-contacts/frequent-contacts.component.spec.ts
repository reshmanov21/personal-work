import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FrequentContactsComponent } from './frequent-contacts.component';

describe('FrequentContactsComponent', () => {
  let component: FrequentContactsComponent;
  let fixture: ComponentFixture<FrequentContactsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FrequentContactsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FrequentContactsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
