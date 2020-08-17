import { Component, OnInit, ViewChild, ComponentRef, OnDestroy } from '@angular/core';
import { KpiChartComponent } from 'src/app/charts/kpi-chart/kpi-chart.component';
import { KpiDesignerComponent } from 'src/app/designers/kpi-designer/kpi-designer.component';
import { MapChartComponent } from 'src/app/charts/map-chart/map-chart.component';
import { MapDesignerComponent } from 'src/app/designers/map-designer/map-designer.component';
import { ComponentType, ComponentPortal } from '@angular/cdk/portal';
import { Chart, ChartExample, Designer } from 'src/app/models/chart';
import { DesignerExamplesService } from 'src/app/services/designer-examples.service';
import {
  faSwatchbook,
  faInfoCircle,
  faMousePointer,
  faHandPointUp,
  faAngleDoubleRight,
  faCopy,
  faChartBar,
  faClone,
  faLightbulb,
  faCertificate,
} from '@fortawesome/free-solid-svg-icons';
import { FiltersService } from 'src/app/services/filters.service';
import { takeUntil, filter, switchMap, tap } from 'rxjs/operators';
import { Subject, forkJoin, Observable } from 'rxjs';
import { loadingTap } from 'src/app/map-with-loading';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';
import { groupByArray, Group } from 'src/app/models/group-by-array';
import { BookmarksService } from 'src/app/services/bookmarks.service';
import { faChartBar as faChartBarThin } from '@fortawesome/free-regular-svg-icons';
import { ChartService, ChartConfig } from 'src/app/services/chart.service';
import { Loadable, Loading } from 'src/app/models/loading';

interface ChartDesigner {
  type: string;
  name: string;
  description: string;
  designerPortal: ComponentPortal<any>;
  examplePortal: ComponentPortal<Chart>;
  exampleData: ChartExample;
}

@Component({
  selector: 'app-chart-designer',
  templateUrl: './chart-designer.component.html',
  styles: [],
})
export class ChartDesignerComponent implements OnInit, OnDestroy {
  faSwatchbook = faSwatchbook;
  faClone = faClone;
  faInfoCircle = faInfoCircle;
  faLightbulb = faLightbulb;
  faCertificate = faCertificate;

  private readonly destroy$ = new Subject<void>();

  public readonly chartDesigners: ChartDesigner[] = [
    {
      type: KpiChartComponent.Type,
      name: 'Number with indicator',
      description:
        'Displays a single number on the screen with optional relative or absolute indicators to quickly see any KPI you may want to keep an eye on.',
      designerPortal: new ComponentPortal(KpiDesignerComponent),
      examplePortal: new ComponentPortal(KpiChartComponent),
      exampleData: {
        metadata: {
          type: KpiChartComponent.Type,
          'format.compare': 'absolute',
          'format.style': 'arrow',
          'format.comparison': 'gt',
          'absolute.comparison': '100',
        },
        data: [{ id: undefined, value: 80 }],
      },
    },
    {
      type: MapChartComponent.Type,
      name: 'Map',
      description: `Visualise data on a geographical level.`,
      designerPortal: new ComponentPortal(MapDesignerComponent),
      examplePortal: new ComponentPortal(MapChartComponent),
      exampleData: {
        metadata: {
          type: MapChartComponent.Type,
          map: 'united_states_of_america',
        },
        data: [
          { id: 'Alabama', value: 6227 },
          { id: 'Alaska', value: 204 },
          { id: 'Arizona', value: 42665 },
          { id: 'Arkansas', value: 5030 },
          { id: 'California', value: 9413 },
          { id: 'Colorado', value: 30814 },
          { id: 'Connecticut', value: 326 },
          { id: 'Delaware', value: 62 },
          { id: 'District of Columbia', value: 161 },
          { id: 'Florida', value: 28527 },
          { id: 'Georgia', value: 1721 },
          { id: 'Hawaii', value: 311 },
          { id: 'Idaho', value: 9457 },
          { id: 'Illinois', value: 3312 },
          { id: 'Indiana', value: 4541 },
          { id: 'Iowa', value: 13375 },
          { id: 'Kansas', value: 1990 },
          { id: 'Kentucky', value: 438 },
          { id: 'Louisiana', value: 2771 },
          { id: 'Maine', value: 139 },
          { id: 'Maryland', value: 673 },
          { id: 'Massachusetts', value: 1267 },
          { id: 'Michigan', value: 3011 },
          { id: 'Minnesota', value: 21084 },
          { id: 'Mississippi', value: 483 },
          { id: 'Missouri', value: 12802 },
          { id: 'Montana', value: 3671 },
          { id: 'National', value: 120282 },
          { id: 'Nebraska', value: 10710 },
          { id: 'Nevada', value: 14656 },
          { id: 'New Hampshire', value: 182 },
          { id: 'New Jersey', value: 3123 },
          { id: 'New Mexico', value: 12871 },
          { id: 'New York', value: 7503 },
          { id: 'North Carolina', value: 19821 },
          { id: 'North Dakota', value: 1296 },
          { id: 'Ohio', value: 6134 },
          { id: 'Oklahoma', value: 592 },
          { id: 'Oregon', value: 14734 },
          { id: 'Pennsylvania', value: 4748 },
          { id: 'Rhode Island', value: 110 },
          { id: 'South Carolina', value: 2702 },
          { id: 'South Dakota', value: 1740 },
          { id: 'Tennessee', value: 2838 },
          { id: 'Texas', value: 10858 },
          { id: 'Utah', value: 10969 },
          { id: 'Vermont', value: 69 },
          { id: 'Virginia', value: 7198 },
          { id: 'Washington', value: 24553 },
          { id: 'West Virginia', value: 131 },
          { id: 'Wisconsin', value: 6473 },
          { id: 'Wyoming', value: 1871 },
        ],
      },
    },
  ];

  public step = 0;

  public selectedDesigner: ChartDesigner;
  public fixedChartName: string;
  public flexibleChartName: string;

  public designerChartConfig: ChartConfig;

  public exampleDownloaded: Observable<Loading>;

  public currentFilters: Group<{ name: string; value: string }>[] = [];

  constructor(
    public filtersService: FiltersService,
    private dictionary: DataDictionaryService,
    private bookmarksService: BookmarksService,
    private chartService: ChartService,
    designerExamples: DesignerExamplesService
  ) {}

  ngOnInit(): void {
    this.filtersService.filterChanges$
      .pipe(
        loadingTap(() => {
          this.currentFilters = groupByArray(
            this.filtersService
              .getCurrentFilters()
              .user_filters.filter((x) => !!x.filter_value)
              .map((x) => ({
                name: this.dictionary.byKey[x.filter_name]?.data_field_alias,
                value: x.filter_value,
              })),
            'name'
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  useDesigner(designer: ChartDesigner): void {
    this.step = 1;
    this.selectedDesigner = designer;

    this.fixedChartName = 'system.designer.' + designer.type + '.fixed_filters';
    this.flexibleChartName = 'system.designer.' + designer.type + '.user_filters';
  }

  public exampleAttached(example: ChartExample, ref: ComponentRef<Chart>): void {
    ref.instance.updateMetadata(example.metadata);
    ref.instance.updateData(example.data);
  }

  public designerAttached(ref: ComponentRef<Designer>): void {
    ref.instance.updateChartExample(this.designerChartConfig);
  }

  public useFixedFiltersExample(designer: ChartDesigner): void {
    this.exampleDownloaded = forkJoin([
      this.chartService.getChartConfig(this.fixedChartName),
      this.bookmarksService.getBookmark(this.fixedChartName, true),
    ]).pipe(
      tap(([chart, _bookmark]) => (this.designerChartConfig = chart)),
      switchMap(() => this.filtersService.filterChanges$),
      loadingTap(() => (this.step = 2))
    );
  }

  public useFlexibleFiltersExample(designer: ChartDesigner): void {
    this.chartService
      .getChartConfig(this.flexibleChartName)
      .pipe(switchMap(() => this.filtersService.filterChanges$));
  }
}
