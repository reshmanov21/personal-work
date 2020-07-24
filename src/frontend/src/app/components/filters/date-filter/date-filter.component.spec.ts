import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DateFilterComponent } from './date-filter.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FiltersService } from 'src/app/services/filters.service';
import { FormsModule, FormBuilder, ReactiveFormsModule } from '@angular/forms';

import { DateFnsConfigurationService } from 'ngx-date-fns';

import { enAU } from 'date-fns/locale';
import { NEVER } from 'rxjs';

describe('DateFilterComponent', () => {
  let component: DateFilterComponent;
  let fixture: ComponentFixture<DateFilterComponent>;

  let filtersServiceMock: FiltersService;

  beforeEach(async(() => {
    filtersServiceMock = {
      from: new Date(),
      to: new Date(),
      filterChanges$: NEVER,
      summary$: NEVER,
      updateFilters: () => {},
    } as any;

    const dateConfig = new DateFnsConfigurationService();
    dateConfig.setLocale(enAU);

    TestBed.configureTestingModule({
      declarations: [DateFilterComponent],
      providers: [
        FormBuilder,
        { provide: FiltersService, useValue: filtersServiceMock },
        { provide: DateFnsConfigurationService, useValue: dateConfig },
      ],
      imports: [HttpClientTestingModule, ReactiveFormsModule],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DateFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.dateDisplay).toBeTruthy();
  });
});
