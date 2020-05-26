import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpotlightComponent } from './spotlight.component';
import { FormsModule, FormBuilder } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

describe('SpotlightComponent', () => {
  let component: SpotlightComponent;
  let fixture: ComponentFixture<SpotlightComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [SpotlightComponent],
      providers: [FormBuilder],
      imports: [HttpClientTestingModule, FontAwesomeModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpotlightComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('searchHasValue', () => {
    it('should get return `true` if the form has a value', () => {
      component.globalFilterSearchForm = { get: () => ({ value: 'test' }) } as any;

      expect(component.searchHasValue).toBeTrue();
    });

    it('should return `true` if the form has a value', () => {
      component.globalFilterSearchForm = { get: () => ({ value: undefined }) } as any;

      expect(component.searchHasValue).toBeFalse();
    });
  });

  it('searchValue should return value from `search` form on the globalFilterSearchForm', () => {
    component.globalFilterSearchForm = { get: () => ({ value: 'test' }) } as any;

    expect(component.searchValue).toEqual('test');
  });
});
