import { Component, OnInit, ComponentRef, OnDestroy, Inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { KpiChartComponent, KpiTypeKey } from 'src/app/charts/kpi-chart/kpi-chart.component';
import { KpiDesignerComponent } from 'src/app/designers/kpi-designer/kpi-designer.component';
import { MapDesignerComponent } from 'src/app/designers/map-designer/map-designer.component';
import { ComponentPortal } from '@angular/cdk/portal';
import { Chart, ChartExample, Designer } from 'src/app/models/chart';
import {
  faSwatchbook,
  faInfoCircle,
  faClone,
  faLightbulb,
  faCertificate,
} from '@fortawesome/free-solid-svg-icons';
import { takeUntil, switchMap, tap } from 'rxjs/operators';
import { Subject, forkJoin, Observable } from 'rxjs';
import { loadingTap } from 'src/app/map-with-loading';
import { groupByArray, Group } from 'src/app/models/group-by-array';
import { Loading } from 'src/app/models/loading';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import { ChartConfig } from 'src/app/models/filters-system';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

interface ChartDesigner {
  type: string;
  name: string;
  description: string;
  designerPortal: ComponentPortal<any>;
  examplePortal: ComponentPortal<Chart<unknown>>;
  exampleData: ChartExample<unknown>;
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
      type: KpiTypeKey,
      name: 'Number with indicator',
      description:
        'Displays a single number on the screen with optional relative or absolute indicators to quickly see any KPI you may want to keep an eye on.',
      designerPortal: new ComponentPortal(KpiDesignerComponent),
      examplePortal: new ComponentPortal(KpiChartComponent),
      exampleData: {
        metadata: {
          type: KpiTypeKey,
          'format.compare': 'absolute',
          'format.style': 'arrow',
          'format.comparison': 'gt',
          'absolute.comparison': '100',
        },
        data: [{ id: undefined, value: 80 }],
      },
    }
  ];

  public step = 0;

  public selectedDesigner: ChartDesigner;
  public fixedChartName: string;
  public flexibleChartName: string;

  public designerChartConfig: ChartConfig;

  public exampleDownloaded: Observable<Loading>;

  public currentFilters: Group<{ name: string; value: string }>[] = [];

  constructor(public readonly filterSystem: InteractionFilterSystemService) {}

  ngOnInit(): void {
    this.filterSystem.filtersUpdated$
      .pipe(
        loadingTap(() => {
          this.currentFilters = groupByArray(
            this.filterSystem
              .getFilterValues()
              .filter((x) => !!x.filter_value)
              .map((x) => ({
                name: this.filterSystem.aliasOf[x.filter_name],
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

  public exampleAttached(example: ChartExample<unknown>, ref: ComponentRef<Chart<unknown>>): void {
    ref.instance.updateMetadata(example.metadata);
    ref.instance.updateData(example.data);
  }

  public designerAttached(ref: ComponentRef<Designer>): void {
    ref.instance.updateChartExample(this.designerChartConfig);
  }

  public useFixedFiltersExample(): void {
    this.exampleDownloaded = forkJoin([
      this.filterSystem.getChartConfig(this.fixedChartName),
      this.filterSystem.loadBookmark(this.fixedChartName, true),
    ]).pipe(
      tap(([chart, _bookmark]) => (this.designerChartConfig = chart)),
      switchMap(() => this.filterSystem.filtersUpdated$),
      loadingTap(() => (this.step = 2))
    );
  }

  public useFlexibleFiltersExample(): void {
    this.filterSystem
      .getChartConfig(this.flexibleChartName)
      .pipe(switchMap(() => this.filterSystem.filtersUpdated$));
  }
}
