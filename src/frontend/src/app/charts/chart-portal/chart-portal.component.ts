import { Component, Input, OnDestroy, ComponentRef, OnInit } from '@angular/core';
import { ChartService } from 'src/app/services/chart.service';
import { ReplaySubject, Subject, of } from 'rxjs';
import { switchMap, tap, map, takeUntil, filter, startWith } from 'rxjs/operators';
import { Loading } from 'src/app/models/loading';
import { faEdit, faRedo } from '@fortawesome/free-solid-svg-icons';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { MapChartComponent } from 'src/app/charts/map-chart/map-chart.component';
import { ChartMetadata, Chart, ChartSize, BaseChartDataPoint, parseMetadata } from 'src/app/models/chart';
import { loadingTap } from 'src/app/map-with-loading';
import { KpiChartComponent } from '../kpi-chart/kpi-chart.component';

@Component({
  selector: 'app-chart-portal',
  template: `
    <div class="h-full grid" style="grid-template-rows: auto 1fr;">
      <div
        *ngIf="chartmeta && chartmeta['display.name']"
        class="mb-2 text-sm uppercase font-bold text-gray-500"
      >
        {{ chartmeta['display.name'] }}
      </div>
      <div
        *ngIf="chartData$ | async as chartData"
        class="z-10 col-start-1 row-start-2 pointer-events-none"
      >
        <app-alert *ngIf="chartData.loading" type="warn" message="Loading"></app-alert>
        <app-alert *ngIf="chartData.error" type="error" [message]="chartData.error"></app-alert>
        <app-alert *ngIf="chartData.warn" type="warn" [message]="chartData.warn"></app-alert>
      </div>
      <ng-template
        [cdkPortalOutlet]="chartPortal"
        (attached)="portalAttached($event)"
      ></ng-template>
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
export class ChartPortalComponent implements OnInit, OnDestroy {
  faEdit = faEdit;
  faRedo = faRedo;

  private readonly destroy$ = new Subject<void>();

  private chartInstanceAttached$ = new ReplaySubject<Chart>(1);

  public chartPortal: ComponentPortal<Chart>;
  public chartName$ = new ReplaySubject<string>(1);
  public readonly chartData$ = new ReplaySubject<Loading>(1);

  public chartmeta: ChartMetadata;
  public availableSizes: ChartSize[];

  @Input()
  public set chartName(v: string) {
    if (v) {
      this.chartName$.next(v);
    }
  }

  constructor(public chartService: ChartService) {}

  ngOnInit(): void {
    this.chartName$
      .pipe(
        filter((name) => !!name),
        switchMap((name) =>
          this.chartService.getChartConfig(name).pipe(
            map((x) => ({ loading: false, data: x.chart_config })),
            startWith({ loading: true }),
            loadingTap((config) => {
              this.chartmeta = parseMetadata(config);

              let type: ComponentType<Chart>;

              if (this.chartmeta.type === MapChartComponent.Type) {
                type = MapChartComponent;
              } else if (this.chartmeta.type === KpiChartComponent.Type) {
                type = KpiChartComponent;
              }

              if (type) {
                this.chartPortal = new ComponentPortal(type);
              }
            }),
            switchMap((result) => {
              if (result.loading) {
                return of({ loading: true });
              }

              return this.chartService.getChartBasic<BaseChartDataPoint>(name).pipe(
                switchMap((data) => {
                  if (!data.data) {
                    return of(data);
                  }

                  return this.chartInstanceAttached$.pipe(
                    tap((instance) => {
                      instance.updateData(data.data);
                    }),
                    map(() => data)
                  );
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
    this.chartInstanceAttached$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public portalAttached(portal: ComponentRef<Chart>): void {
    this.availableSizes = portal.instance.availableSizes;
    portal.instance.updateMetadata(this.chartmeta);

    this.chartInstanceAttached$.next(portal.instance);
  }
}
