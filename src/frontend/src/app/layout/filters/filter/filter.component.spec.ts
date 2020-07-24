import { async, ComponentFixture, TestBed, tick, fakeAsync } from '@angular/core/testing';

import { FilterComponent } from './filter.component';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EventEmitter } from '@angular/core';
import { SearchFilter } from 'src/app/models/search-filter';
import { FiltersService } from 'src/app/services/filters.service';
import { OAuthModule } from 'angular-oauth2-oidc';
import { NEVER } from 'rxjs';

describe('FilterComponent', () => {
  let component: FilterComponent;
  let fixture: ComponentFixture<FilterComponent>;
  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    filtersServiceMock = {
      filterChanges$: NEVER,
      refreshFilters: () => {},
    } as any;

    TestBed.configureTestingModule({
      declarations: [FilterComponent],
      providers: [{ provide: FiltersService, useValue: filtersServiceMock }],
      imports: [FormsModule, HttpClientTestingModule, OAuthModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.heading).toBeUndefined();
    expect(component.filters).toBeUndefined();
  });
});
