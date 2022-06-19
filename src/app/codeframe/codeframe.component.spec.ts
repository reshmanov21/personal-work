import { TestBed, async } from '@angular/core/testing';
import { CodeframeComponent } from './codeframe.component';

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CodeframeComponent],
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(CodeframeComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
