import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PromisableButtonComponent } from './promisable-button.component';

describe('PromisableButtonComponent', () => {
  let component: PromisableButtonComponent;
  let fixture: ComponentFixture<PromisableButtonComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PromisableButtonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PromisableButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
