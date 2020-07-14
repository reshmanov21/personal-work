import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FaSortHeaderComponent } from './fa-sort-header.component';

describe('FaSortHeaderComponent', () => {
  let component: FaSortHeaderComponent;
  let fixture: ComponentFixture<FaSortHeaderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FaSortHeaderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FaSortHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
