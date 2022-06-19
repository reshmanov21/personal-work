import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CodeframeEditorComponent } from './codeframe-editor.component';

describe('CodeframeEditorComponent', () => {
  let component: CodeframeEditorComponent;
  let fixture: ComponentFixture<CodeframeEditorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CodeframeEditorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CodeframeEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
