import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpektrumComponent } from './spektrum.component';

describe('SpektrumComponent', () => {
  let component: SpektrumComponent;
  let fixture: ComponentFixture<SpektrumComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SpektrumComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpektrumComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
