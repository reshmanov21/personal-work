import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { FiltersComponent } from './filters.component';
import { FiltersService } from 'src/app/services/filters.service';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { DropdownComponent } from 'src/app/components/dropdown/dropdown.component';
import { FilterComponent } from './filter/filter.component';
import { SpotlightComponent } from 'src/app/components/spotlight/spotlight.component';
import { RangeFilterComponent } from './range-filter/range-filter.component';
import { NEVER } from 'rxjs';
import { OAuthModule, OAuthService, UrlHelperService } from 'angular-oauth2-oidc';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    filtersServiceMock = {
      filterChanges$: NEVER,
      refreshFilters: () => {},
    } as any;

    TestBed.configureTestingModule({
      declarations: [
        FiltersComponent,
        DropdownComponent,
        FilterComponent,
        RangeFilterComponent,
        SpotlightComponent,
      ],
      providers: [FormBuilder, { provide: FiltersService, useValue: filtersServiceMock }],
      imports: [
        HttpClientTestingModule,
        FontAwesomeModule,
        FormsModule,
        ReactiveFormsModule,
        OAuthModule.forRoot(),
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
