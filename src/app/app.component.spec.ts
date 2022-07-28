import { TestBed, async } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';
import { TabViewComponent } from './layout/tab-view/tab-view.component';
import { FormBuilder } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SummaryComponent } from './layout/summary/summary.component';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { OAuthModule } from 'angular-oauth2-oidc';
import { FilterComponent } from './components/filters/filter/filter.component';
import { FiltersComponent } from './layout/filters/filters.component';

describe('AppComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        AppComponent,
        FilterComponent,
        FiltersComponent,
        TabViewComponent,
        SummaryComponent,
      ],
      providers: [FormBuilder],
      imports: [
        RouterTestingModule,
        FontAwesomeModule,
        HttpClientTestingModule,
        MatBottomSheetModule,
        OAuthModule.forRoot()
      ],
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
