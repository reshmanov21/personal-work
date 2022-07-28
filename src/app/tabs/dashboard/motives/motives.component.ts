import { Component, OnInit, OnDestroy } from '@angular/core';
import { of, Subject, Observable } from 'rxjs';
import { ApiResult } from 'src/app/models/api-results';
import {
  FilterNames,
  InteractionFilterSystemService,
} from 'src/app/services/interaction-filter-system.service';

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
export class MotivesComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  public readonly topTenResults = of({ page: 1, pageSize: 10 });

  public showBreakdown = false;

  constructor(public readonly filterSystem: InteractionFilterSystemService) {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public toggleBreakdown(): void {
    this.showBreakdown = !this.showBreakdown;
  }
}
