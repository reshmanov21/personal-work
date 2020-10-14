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
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MotivesComponent } from './tabs/dashboard/motives/motives.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { BaseUrlInterceptor } from './base-url.interceptor';
import { AuthInterceptor } from './auth.interceptor';
import { FilterComponent } from './components/filters/filter/filter.component';
import { AlertComponent } from './components/alert/alert.component';
import { InteractionViewComponent } from './tabs/interactions/interaction-view/interaction-view.component';
import { AccordionItemComponent } from './components/accordion-item/accordion-item.component';
import { AccordionComponent } from './components/accordion/accordion.component';
import { DurationToTimePipe } from './pipes/duration-to-time.pipe';
import { DropdownComponent } from './components/dropdown/dropdown.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { IconsModule } from './icons/icons.module';
import { RangeFilterComponent } from './components/filters/range-filter/range-filter.component';
import { BlurOnClickDirective } from './directives/blur-on-click.directive';
import { TableComponent } from './components/table/table.component';
import { SummaryBoxComponent } from './components/summary-box/summary-box.component';
import { SummaryComponent } from './layout/summary/summary.component';
import { ReplacePipe } from './pipes/replace.pipe';
import { ToggleComponent } from './components/toggle/toggle.component';
import { CheckboxComponent } from './components/checkbox/checkbox.component';
import { IconCheckboxComponent } from './components/icon-checkbox/icon-checkbox.component';
import { BiSimpleViewComponent } from './tabs/business-intelligence/bi-simple-view/bi-simple-view.component';
import { BiAdvancedViewComponent } from './tabs/business-intelligence/bi-advanced-view/bi-advanced-view.component';
import { SparklineComponent } from './components/sparkline/sparkline.component';
import { CartesianChartComponent } from './charts/cartesian-chart/cartesian-chart.component';
import { RidgelineChartComponent } from './charts/ridgeline-chart/ridgeline-chart.component';
import { HeatlineChartComponent } from './charts/heatline-chart/heatline-chart.component';
import { ValueListFilterComponent } from './components/filters/value-list-filter/value-list-filter.component';
import { BinarySwitchFilterComponent } from './components/filters/binary-switch-filter/binary-switch-filter.component';
import { ListFilterComponent } from './components/filters/list-filter/list-filter.component';
import { DateFilterComponent } from './components/filters/date-filter/date-filter.component';
import { TranscriptQueriesFilterComponent } from './components/filters/transcript-queries-filter/transcript-queries-filter.component';
import { AnychartComponent } from './charts/anychart/anychart.component';
import { AppConfigService } from './services/app-config.service';
import { PromisableButtonComponent } from './components/promisable-button/promisable-button.component';
import { BookmarksComponent } from './components/bookmarks/bookmarks.component';

import { DateFnsModule } from 'ngx-date-fns';
import { OAuthModule } from 'angular-oauth2-oidc';
import { ParseUtcPipe } from './pipes/parse-utc';
import { NgScrollbarModule } from 'ngx-scrollbar';

import { DateFnsConfigurationService } from 'ngx-date-fns';
import { enUS, enAU } from 'date-fns/locale';
import { FaSortHeaderComponent } from './components/fa-sort-header/fa-sort-header.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTableModule } from '@angular/material/table';
import { CdkTableModule } from '@angular/cdk/table';
import { MatSortModule } from '@angular/material/sort';
import { BrushTimelineComponent } from './charts/brush-timeline/brush-timeline.component';
import { DfnsParseISOPipe } from './pipes/dfns-parse-iso.pipe';
import { TagEditorComponent } from './components/tag-editor/tag-editor.component';
import { WorkspaceComponent } from './tabs/workspace/workspace.component';
import { MatGridListModule } from '@angular/material/grid-list';
import { LayoutModule } from '@angular/cdk/layout';
import { ChartPortalComponent } from './charts/chart-portal/chart-portal.component';
import { MapChartComponent } from './charts/map-chart/map-chart.component';
import { KpiChartComponent } from './charts/kpi-chart/kpi-chart.component';
import { ChartDesignerComponent } from './tabs/chart-designer/chart-designer.component';
import { KpiDesignerComponent } from './designers/kpi-designer/kpi-designer.component';
import { MapDesignerComponent } from './designers/map-designer/map-designer.component';
import { TransfersComponent } from './tabs/transfers/transfers.component';
import { SankeyChartComponent } from './charts/sankey-chart/sankey-chart.component';
import { TableChartComponent } from './charts/table-chart/table-chart.component';
import { CarouselComponent } from './components/carousel/carousel.component';
import { CarouselSlideComponent } from './components/carousel-slide/carousel-slide.component';
import { SpektrumComponent } from './components/spektrum/spektrum.component';
import { SnackbarComponent } from './components/snackbar/snackbar.component';
import { ParseZonedPipe } from './pipes/parse-zoned.pipe';
import { CodeframeListComponent } from './codeframe/codeframe-list/codeframe-list.component';
import { CodeframeEditorComponent } from './codeframe/codeframe-editor/codeframe-editor.component';
import { CheatSheetComponent } from './codeframe/cheat-sheet/cheat-sheet.component';

import { MonacoEditorModule, NgxMonacoEditorConfig } from 'ngx-monaco-editor';
import { CodeframeComponent } from './codeframe/codeframe.component';
import { GridstackComponent } from './components/gridstack/gridstack/gridstack.component';
import { GridstackItemComponent } from './components/gridstack/gridstack-item/gridstack-item.component';
import { GridstackDraggableDirective } from './components/gridstack/gridstack-draggable.directive';
import { EditPanelComponent } from './tabs/workspace/edit-panel/edit-panel.component';
import { AddNewPanelComponent } from './tabs/workspace/add-new-panel/add-new-panel.component';
import { MatPaginatorModule } from '@angular/material/paginator';
import { FeedbackComponent } from './components/feedback/feedback.component';
import { AboutComponent } from './components/about/about.component';
import { AdminComponent } from './tabs/admin/admin.component';
import { DataDictionaryComponent } from './tabs/admin/data-dictionary/data-dictionary.component';
import { DictionaryItemEditComponent } from './tabs/admin/data-dictionary/dictionary-item-edit/dictionary-item-edit.component';
import { PromisableFieldComponent } from './components/promisable-field/promisable-field.component';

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

const monacoConfig: NgxMonacoEditorConfig = {
  onMonacoLoad: () => {
    window.monaco.languages.register({ id: 'sempal' });

    // Register a tokens provider for the language
    window.monaco.languages.setMonarchTokensProvider('sempal', {
      keywords: ['CONTAINS', 'M', 'ADJ'],

      typeKeywords: ['boolean', 'double', 'byte', 'int', 'short', 'char', 'void', 'long', 'float'],

      operators: ['AND', 'OR', 'NOT'],

      // we include these common regular expressions
      symbols: /[=><!~?:&|+\-*\/\^%]+@/,

      // C# style strings
      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

      tokenizer: {
        root: [
          // identifiers and keywords
          [
            /[A-Za-z_$][\w$]*/,
            {
              cases: {
                '@typeKeywords': 'keyword',
                '@keywords': 'keyword',
                '@default': 'identifier',
              },
            },
          ],
          [/[A-Z][\w\$]*/, 'type.identifier'], // to show class names nicely

          // whitespace
          {
            include: '@whitespace',
          },

          // delimiters and operators
          [/[{}()\[\]]/, '@brackets'],
          [/[<>](?!@symbols)/, '@brackets'],
          [
            /@symbols/,
            {
              cases: {
                '@operators': 'operator',
                '@default': '',
              },
            },
          ],

          // @ annotations.
          // As an example, we emit a debugging log message on these tokens.
          // Note: message are supressed during the first load -- change some lines to see them.
          [
            /@\s*[a-zA-Z_\$][\w\$]*/,
            {
              token: 'annotation',
              log: 'annotation token: $0',
            },
          ],

          // numbers
          [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
          [/0[xX][0-9a-fA-F]+/, 'number.hex'],
          [/\d+/, 'number'],

          // delimiter: after number because of .\d floats
          [/[;,.]/, 'delimiter'],

          // strings
          [/"([^"\\]|\\.)*$/, 'string.invalid'], // non-teminated string
          [
            /"/,
            {
              token: 'string.quote',
              bracket: '@open',
              next: '@string',
            },
          ],

          // characters
          [/'[^\\']'/, 'string'],
          [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
          [/'/, 'string.invalid'],
        ],

        comment: [
          [/[^\/*]+/, 'comment'],
          [/\/\*/, 'comment', '@push'], // nested comment
          [/\\*/, 'comment', '@pop'],
          [/[\/*]/, 'comment'],
        ],

        string: [
          [/[^\\"]+/, 'string'],
          [/@escapes/, 'string.escape'],
          [/\\./, 'string.escape.invalid'],
          [
            /"/,
            {
              token: 'string.quote',
              bracket: '@close',
              next: '@pop',
            },
          ],
        ],

        whitespace: [
          [/[ \t\r\n]+/, 'white'],
          [/\/\*/, 'comment', '@comment'],
          [/\/\/.*$/, 'comment'],
        ],
      },
    } as any);

    // Define a new theme that contains only rules that match this language

    // Register a completion item provider for the new language
    window.monaco.languages.registerCompletionItemProvider('sempal', {
      provideCompletionItems: () => {
        const suggestions = [
          {
            label: 'AND',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'AND',
          },
          {
            label: 'OR',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'OR',
          },
          {
            label: 'NOT',
            kind: monaco.languages.CompletionItemKind.Text,
            insertText: 'NOT',
          },
          {
            label: 'CONTAINS',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'CONTAINS["${1:string}", ${2:percent}]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
          {
            label: 'TAG',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'TAG["${1:tag name}"]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
          {
            label: 'ADJ',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'ADJ["${1:noun}"]= ${2:adjective}]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
          {
            label: 'M',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: 'M["(${1:word1})"]',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          },
        ];
        return {
          suggestions,
        } as monaco.languages.CompletionList;
      },
    });
  },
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
    ReplacePipe,
    ToggleComponent,
    CheckboxComponent,
    IconCheckboxComponent,
    BiSimpleViewComponent,
    BiAdvancedViewComponent,
    SparklineComponent,
    CartesianChartComponent,
    RidgelineChartComponent,
    HeatlineChartComponent,
    ValueListFilterComponent,
    BinarySwitchFilterComponent,
    ListFilterComponent,
    DateFilterComponent,
    TranscriptQueriesFilterComponent,
    AnychartComponent,
    PromisableButtonComponent,
    BookmarksComponent,
    ParseUtcPipe,
    FaSortHeaderComponent,
    BrushTimelineComponent,
    DfnsParseISOPipe,
    TagEditorComponent,
    WorkspaceComponent,
    ChartPortalComponent,
    MapChartComponent,
    KpiChartComponent,
    ChartDesignerComponent,
    KpiDesignerComponent,
    MapDesignerComponent,
    TransfersComponent,
    SankeyChartComponent,
    TableChartComponent,
    CarouselComponent,
    CarouselSlideComponent,
    SpektrumComponent,
    SnackbarComponent,
    ParseZonedPipe,
    CodeframeComponent,
    CodeframeListComponent,
    CodeframeEditorComponent,
    CheatSheetComponent,
    GridstackComponent,
    GridstackItemComponent,
    GridstackDraggableDirective,
    EditPanelComponent,
    AddNewPanelComponent,
    FeedbackComponent,
    AboutComponent,
    AdminComponent,
    DataDictionaryComponent,
    DictionaryItemEditComponent,
    PromisableFieldComponent,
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
    MatButtonToggleModule,
    MatSnackBarModule,
    MatBottomSheetModule,
    MatSortModule,
    MatPaginatorModule,
    CdkTableModule,
    MatTableModule,
    MatGridListModule,
    LayoutModule,
    NgScrollbarModule,
    MonacoEditorModule.forRoot(monacoConfig), // use forRoot() in main app module only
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
