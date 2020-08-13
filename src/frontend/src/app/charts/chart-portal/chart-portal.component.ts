import {
  Component,
  Input,
  OnDestroy,
  ElementRef,
  ViewChild,
  ComponentFactoryResolver,
  Injector,
  ApplicationRef,
  AfterViewInit,
  ComponentRef,
} from '@angular/core';
import { ChartService } from 'src/app/services/chart.service';
import { ReplaySubject, Subject, of } from 'rxjs';
import { switchMap, tap, map, takeUntil, filter, startWith, take } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';
import { faEdit, faRedo } from '@fortawesome/free-solid-svg-icons';
import { DomPortalOutlet, ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { MapChartComponent } from 'src/app/charts/map-chart/map-chart.component';
import { ChartMetadata, Chart, ChartSize, BaseChartDataPoint } from 'src/app/models/chart';
import { loadingTap } from 'src/app/map-with-loading';
import { KpiChartComponent } from '../kpi-chart/kpi-chart.component';

@Component({
  selector: 'app-chart-portal',
  template: `
    <div
      [class]="'h-full p-2 grid shadow rounded ' + backgroundColour"
      style="grid-template-rows: auto 1fr;"
    >
      <div *ngIf="!chromeless" class="mb-2 h-8 row-start-1 flex items-center justify-between">
        <span *ngIf="!editMode; else chartList">
          {{ (chartName$ | async) || 'No chart set' }}
        </span>
        <ng-template #chartList>
          <ng-container *ngIf="chartService.savedCharts$ | async as savedCharts">
            <select
              *ngIf="savedCharts.data"
              id="yourCharts"
              class="form-select py-1 text-sm mt-1 mb-2"
              [ngModel]="chartName$ | async"
              (ngModelChange)="chartName$.next($event); editMode = false"
            >
              <option selected>Select a chart</option>
              <option *ngFor="let chart of savedCharts.data" [value]="chart">
                {{ chart }}
              </option>
            </select>

            <app-alert
              *ngIf="!savedCharts.loading && savedCharts.data.length === 0"
              class="block py-2"
              type="info"
              small="true"
              message="You have no saved charts"
            ></app-alert>

            <app-alert
              *ngIf="savedCharts.loading"
              class="block py-2"
              type="warn"
              small="true"
              message="Loading"
            ></app-alert>
          </ng-container>
        </ng-template>
        <div>
          <button class="btn text-blue-500" (click)="editMode = !editMode">
            <fa-icon [icon]="faEdit"></fa-icon>
          </button>
          <button class="btn text-teal-500" (click)="refresh()">
            <fa-icon [icon]="faRedo"></fa-icon>
          </button>
        </div>
      </div>
      <div
        *ngIf="chartData$ | async as chartData"
        class="z-10 col-start-1 row-start-2 pointer-events-none"
      >
        <app-alert *ngIf="chartData.loading" type="warn" message="Loading"></app-alert>
        <app-alert *ngIf="chartData.error" type="error" [message]="chartData.error"></app-alert>
        <app-alert *ngIf="chartData.warn" type="warn" [message]="chartData.warn"></app-alert>
      </div>
      <div class="col-start-1 row-start-2" #chartElement></div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class ChartPortalComponent implements AfterViewInit, OnDestroy {
  faEdit = faEdit;
  faRedo = faRedo;

  private readonly destroy$ = new Subject<void>();

  private domPortalOutlet: DomPortalOutlet;
  private ref: ComponentRef<Chart>;

  public chartName$ = new ReplaySubject<string>(1);
  public readonly chartData$ = new ReplaySubject<Loading>(1);

  public availableSizes: ChartSize[];
  public backgroundColour = 'bg-white';

  @Input()
  public editMode = false;

  @Input()
  public chromeless = false;

  @Input()
  public heightUnits = 6;

  @Input()
  public set chartName(v: string) {
    if (v) {
      this.chartName$.next(v);
    }
  }

  @ViewChild('chartElement')
  chartElement: ElementRef<HTMLDivElement>;

  constructor(
    public chartService: ChartService,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef
  ) {}

  ngAfterViewInit(): void {
    this.chartName$
      .pipe(
        filter((name) => !!name),
        tap(() => this.domPortalOutlet?.detach()),
        switchMap((name) =>
          this.chartService.getChartConfig(name).pipe(
            map((x) => ({ loading: false, data: x.chart_config })),
            startWith({ loading: true }),
            loadingTap((config) => {
              const chartmeta: ChartMetadata = {
                name: config.find((x) => x.config_item === 'chart_name').config_value as string,
                type: 'chart type not set in metadata',
              };

              config
                .filter((x) => x.config_item === 'chart_type')
                .forEach((meta) => {
                  if (typeof meta.config_value === 'string') {
                    const split = meta.config_value.split('=');
                    chartmeta[split[0]] = split[1];
                  }
                });

              let type: ComponentType<Chart>;

              if (chartmeta.type === 'map') {
                type = MapChartComponent;
              } else if (chartmeta.type === 'kpi') {
                type = KpiChartComponent;
              }

              if (type) {
                this.domPortalOutlet = new DomPortalOutlet(
                  this.chartElement.nativeElement,
                  this.componentFactoryResolver,
                  this.appRef,
                  this.injector
                );

                const portal: ComponentPortal<Chart> = new ComponentPortal(type);

                this.ref = this.domPortalOutlet.attachComponentPortal(portal);
                this.availableSizes = this.ref.instance.availableSizes;
                this.ref.instance.updateMetadata(chartmeta);
              }
            }),
            switchMap((result) => {
              if (result.loading) {
                return of({ loading: true });
              }

              return this.chartService.getChartBasic<BaseChartDataPoint>(name).pipe(
                loadingTap((data) => {
                  this.ref?.instance.updateData(data);
                })
              );
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.chartData$.next(result);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public refresh(): void {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.chartName$.pipe(take(1)).subscribe((name) => this.chartName$.next(name));
  }

  private mapColourToCss(colour: string): string {
    switch (colour) {
      case 'blue':
        return 'bg-blue-500';
      default:
        return 'bg-white';
    }
  }
}
