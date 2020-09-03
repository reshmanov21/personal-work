import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { of, Subject, Observable } from 'rxjs';
import { FiltersService } from 'src/app/services/filters.service';
import { Router, ActivatedRoute } from '@angular/router';
import { map, takeUntil } from 'rxjs/operators';
import { ChartService } from 'src/app/services/chart.service';
import { Loadable, Loading } from 'src/app/models/loading';
import { loadingMap, loadingTap } from 'src/app/map-with-loading';
import { ApiResult } from 'src/app/models/api-results';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

export interface MotiveA {
  row_id: number;
  call_motive_a: string;
  interaction_count: number;
}

export interface MotiveB {
  row_id: number;
  call_motive_b: string;
  interaction_count: number;
}

@Component({
  selector: 'app-motives',
  templateUrl: './motives.component.html',
})
export class MotivesComponent implements OnInit, OnDestroy {
  FilterNames = FilterNames;

  private readonly destroy$ = new Subject<void>();

  public readonly topTenResults = of({ page: 1, pageSize: 10 });

  public showBreakdown = false;

  public motivesBreakdown$: Observable<ApiResult<unknown[]>>;

  public motiveClick = [(cell: string) => this.selectA(cell), (cell: string) => this.selectB(cell)];

  constructor(
    public dictionary: DataDictionaryService,
    private route: ActivatedRoute,
    private router: Router,
    private chartService: ChartService,
    private filtersService: FiltersService
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map((q) => q.get('d')),
        takeUntil(this.destroy$)
      )
      .subscribe((tab) => (this.showBreakdown = tab === 'table'));

    this.motivesBreakdown$ = this.chartService.getChart('interaction_motives');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public toggleBreakdown(): void {
    this.showBreakdown = !this.showBreakdown;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { d: this.showBreakdown ? 'table' : 'chart' },
      queryParamsHandling: 'merge',
    });
  }

  private selectA(a: string): void {
    this.filtersService.filters.call_motive_a[a].selected = true;
    this.filtersService.updateFilters();
  }

  private selectB(b: string): void {
    this.filtersService.filters.call_motive_b[b].selected = true;
    this.filtersService.updateFilters();
  }
}
