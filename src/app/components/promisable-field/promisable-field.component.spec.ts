import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PromisableFieldComponent } from './promisable-field.component';

describe('PromisableFieldComponent', () => {
  let component: PromisableFieldComponent;
  let fixture: ComponentFixture<PromisableFieldComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PromisableFieldComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PromisableFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
