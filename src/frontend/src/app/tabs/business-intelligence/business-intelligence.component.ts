import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-business-intelligence',
  template: `
    <div class="md:m-4">
      <div class="flex flex-row justify-between p-4 bg-white rounded-sm shadow">
        <span class="text-lg">Business Intelligence</span>
        <div class="flex items-center">
          <span class="mr-4">Advanced View</span>
          <app-toggle
            [ngModel]="advanced"
            (ngModelChange)="toggleAdvancedView($event)"
          ></app-toggle>
        </div>
      </div>

      <app-bi-simple-view *ngIf="!advanced"></app-bi-simple-view>
      <app-bi-advanced-view *ngIf="advanced"></app-bi-advanced-view>
    </div>
  `,
  styles: [],
})
export class BusinessIntelligenceComponent implements OnDestroy {
  private readonly destroy$ = new Subject<void>();

  public advanced = false;

  constructor(private router: Router, activatedRoute: ActivatedRoute) {
    activatedRoute.queryParamMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      if (params.has('advanced')) {
        this.advanced = params.get('advanced') === 'true';
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public toggleAdvancedView(advanced: boolean): void {
    this.router.navigate([], {
      queryParams: { advanced },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
