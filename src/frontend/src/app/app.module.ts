// tslint:disable-next-line: no-reference
/// <reference path="../../node_modules/anychart/dist/index.d.ts"/>

import { BrowserModule } from '@angular/platform-browser';
import { NgModule, APP_INITIALIZER } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FiltersComponent } from './layout/filters/filters.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { TabViewComponent } from './layout/tab-view/tab-view.component';
import { DashboardComponent } from './tabs/dashboard/dashboard.component';

import { InteractionsComponent } from './tabs/interactions/interactions.component';
import { TimelinesComponent } from './tabs/timelines/timelines.component';
import { BusinessIntelligenceComponent } from './tabs/business-intelligence/business-intelligence.component';
import { FrequentContactsComponent } from './tabs/frequent-contacts/frequent-contacts.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MotivesComponent } from './tabs/dashboard/motives/motives.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { BaseUrlInterceptor } from './base-url.interceptor';
import { AuthInterceptor } from './auth.interceptor';
import { FilterComponent } from './layout/filters/filter/filter.component';
import { AlertComponent } from './components/alert/alert.component';
import { InteractionViewComponent } from './tabs/interactions/interaction-view/interaction-view.component';
import { AccordionItemComponent } from './components/accordion-item/accordion-item.component';
import { AccordionComponent } from './components/accordion/accordion.component';
import { DurationToTimePipe } from './pipes/duration-to-time.pipe';
import { DropdownComponent } from './components/dropdown/dropdown.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { IconsModule } from './icons/icons.module';
import { RangeFilterComponent } from './layout/filters/range-filter/range-filter.component';
import { BlurOnClickDirective } from './directives/blur-on-click.directive';
import { TableComponent } from './components/table/table.component';
import { SummaryBoxComponent } from './components/summary-box/summary-box.component';
import { SummaryComponent } from './layout/summary/summary.component';
import { SpotlightComponent } from './components/spotlight/spotlight.component';
import { ReplacePipe } from './pipes/replace.pipe';
import { ToggleComponent } from './components/toggle/toggle.component';
import { CheckboxComponent } from './components/checkbox/checkbox.component';
import { BiSimpleViewComponent } from './tabs/business-intelligence/bi-simple-view/bi-simple-view.component';
import { BiAdvancedViewComponent } from './tabs/business-intelligence/bi-advanced-view/bi-advanced-view.component';
import { SparklineComponent } from './components/sparkline/sparkline.component';
import { BarChartComponent } from './charts/bar-chart/bar-chart.component';
import { RidgelineChartComponent } from './charts/ridgeline-chart/ridgeline-chart.component';
import { HeatlineChartComponent } from './charts/heatline-chart/heatline-chart.component';
import { QueuesFilterComponent } from './components/filters/queues-filter/queues-filter.component';
import { BusinessLinesFilterComponent } from './components/filters/business-lines-filter/business-lines-filter.component';
import { DaysOfTheWeekFilterComponent } from './components/filters/days-of-the-week-filter/days-of-the-week-filter.component';
import { DurationFilterComponent } from './components/filters/duration-filter/duration-filter.component';
import { GroupsFilterComponent } from './components/filters/groups-filter/groups-filter.component';
import { SupervisorsFilterComponent } from './components/filters/supervisors-filter/supervisors-filter.component';
import { AgentsFilterComponent } from './components/filters/agents-filter/agents-filter.component';
import { MarketsFilterComponent } from './components/filters/markets-filter/markets-filter.component';
import { RegionsFilterComponent } from './components/filters/regions-filter/regions-filter.component';
import { SitesFilterComponent } from './components/filters/sites-filter/sites-filter.component';
import { StatesFilterComponent } from './components/filters/states-filter/states-filter.component';
import { RccsFilterComponent } from './components/filters/rccs-filter/rccs-filter.component';
import { MotivesFilterComponent } from './components/filters/motives-filter/motives-filter.component';
import { SentimentFilterComponent } from './components/filters/sentiment-filter/sentiment-filter.component';
import { TransfersFilterComponent } from './components/filters/transfers-filter/transfers-filter.component';
import { DirectionsFilterComponent } from './components/filters/directions-filter/directions-filter.component';
import { TypesFilterComponent } from './components/filters/types-filter/types-filter.component';
import { CustomerNumbersFilterComponent } from './components/filters/customer-numbers-filter/customer-numbers-filter.component';
import { CallAniFilterComponent } from './components/filters/call-ani-filter/call-ani-filter.component';
import { CallDnisFilterComponent } from './components/filters/call-dnis-filter/call-dnis-filter.component';
import { CallCtiIdFilterComponent } from './components/filters/call-cti-id-filter/call-cti-id-filter.component';
import { CallXucIdFilterComponent } from './components/filters/call-xuc-id-filter/call-xuc-id-filter.component';
import { FilterListComponent } from './components/filters/filter-list/filter-list.component';
import { ListFilterComponent } from './layout/filters/list-filter/list-filter.component';
import { DateFilterComponent } from './components/filters/date-filter/date-filter.component';
import { TranscriptQueriesFilterComponent } from './components/filters/transcript-queries-filter/transcript-queries-filter.component';
import { CallRecordingIdFilterComponent } from './components/filters/call-recording-id-filter/call-recording-id-filter.component';
import { AnychartComponent } from './charts/anychart/anychart.component';
import { AppConfigService } from './services/app-config.service';
import { PromisableButtonComponent } from './components/promisable-button/promisable-button.component';
import { BookmarksComponent } from './components/bookmarks/bookmarks.component';

import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { DateFnsModule } from 'ngx-date-fns';
import { OAuthModule } from 'angular-oauth2-oidc';
import { ParseUtcPipe } from './pipes/parse-utc';

import { DateFnsConfigurationService } from 'ngx-date-fns';
import { enUS, enAU } from 'date-fns/locale';
import { FaSortHeaderComponent } from './components/fa-sort-header/fa-sort-header.component';
import { MatTableModule } from '@angular/material/table';
import { CdkTableModule } from '@angular/cdk/table';
import { MatSortModule } from '@angular/material/sort';
import { BrushTimelineComponent } from './charts/brush-timeline/brush-timeline.component';

const appInitializerFn = (appConfig: AppConfigService) => {
  return () => {
    return appConfig.loadAppConfig();
  };
};

const dateFnsConfigurationInitialiserFn = () => {
  const config = new DateFnsConfigurationService();

  if (navigator.language.toLowerCase() === 'en-au') {
    config.setLocale(enAU);
  } else {
    config.setLocale(enUS);
  }

  return config;
};

@NgModule({
  declarations: [
    AppComponent,
    FiltersComponent,
    TabViewComponent,
    DashboardComponent,
    InteractionsComponent,
    TimelinesComponent,
    BusinessIntelligenceComponent,
    FrequentContactsComponent,
    MotivesComponent,
    FilterComponent,
    AlertComponent,
    InteractionViewComponent,
    AccordionItemComponent,
    AccordionComponent,
    DurationToTimePipe,
    DropdownComponent,
    PaginationComponent,
    RangeFilterComponent,
    BlurOnClickDirective,
    TableComponent,
    SummaryBoxComponent,
    SummaryComponent,
    SpotlightComponent,
    ReplacePipe,
    ToggleComponent,
    CheckboxComponent,
    BiSimpleViewComponent,
    BiAdvancedViewComponent,
    SparklineComponent,
    BarChartComponent,
    RidgelineChartComponent,
    HeatlineChartComponent,
    QueuesFilterComponent,
    BusinessLinesFilterComponent,
    DaysOfTheWeekFilterComponent,
    DurationFilterComponent,
    GroupsFilterComponent,
    SupervisorsFilterComponent,
    AgentsFilterComponent,
    MarketsFilterComponent,
    RegionsFilterComponent,
    SitesFilterComponent,
    StatesFilterComponent,
    RccsFilterComponent,
    MotivesFilterComponent,
    SentimentFilterComponent,
    TransfersFilterComponent,
    DirectionsFilterComponent,
    TypesFilterComponent,
    CustomerNumbersFilterComponent,
    CallAniFilterComponent,
    CallDnisFilterComponent,
    CallCtiIdFilterComponent,
    CallXucIdFilterComponent,
    FilterListComponent,
    ListFilterComponent,
    DateFilterComponent,
    TranscriptQueriesFilterComponent,
    CallRecordingIdFilterComponent,
    AnychartComponent,
    PromisableButtonComponent,
    BookmarksComponent,
    ParseUtcPipe,
    FaSortHeaderComponent,
    BrushTimelineComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    ScrollingModule,
    DragDropModule,
    OverlayModule,
    PortalModule,
    FontAwesomeModule,
    IconsModule,
    MatBottomSheetModule,
    MatSortModule,
    CdkTableModule,
    MatTableModule,
    DateFnsModule.forRoot(),
    OAuthModule.forRoot(),
  ],
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: appInitializerFn,
      multi: true,
      deps: [AppConfigService],
    },
    { provide: HTTP_INTERCEPTORS, useClass: BaseUrlInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    { provide: DateFnsConfigurationService, useFactory: dateFnsConfigurationInitialiserFn },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
