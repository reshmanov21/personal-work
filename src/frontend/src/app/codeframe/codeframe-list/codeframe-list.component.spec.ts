import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CodeframeListComponent } from './codeframe-list.component';

describe('CodeframeListComponent', () => {
  let component: CodeframeListComponent;
  let fixture: ComponentFixture<CodeframeListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CodeframeListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CodeframeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
