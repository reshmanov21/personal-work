import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BiSimpleViewComponent } from './bi-simple-view.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReplacePipe } from 'src/app/pipes/replace.pipe';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

describe('BiSimpleViewComponent', () => {
  let component: BiSimpleViewComponent;
  let fixture: ComponentFixture<BiSimpleViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [BiSimpleViewComponent, ReplacePipe],
      imports: [HttpClientTestingModule, FormsModule, RouterTestingModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BiSimpleViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
