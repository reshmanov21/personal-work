import { ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { Observable, Subject } from 'rxjs';
import { takeUntil, tap } from 'rxjs/operators';
import { guid } from 'src/app/models/guid';
import { Panel } from 'src/app/models/workspace';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';

@Component({
  selector: 'app-add-new-panel',
  templateUrl: './add-new-panel.component.html',
})
export class AddNewPanelComponent {

  private destroy$: Subject<void> = new Subject<void>();
  public savedCharts$: string[];
  public form = new FormGroup({
    chart: new FormControl('', Validators.required),
    title: new FormControl(),
  });


  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    private readonly bottomSheetRef: MatBottomSheetRef,
    private readonly cd: ChangeDetectorRef
  ) {
    this.filterSystem.loadSavedCharts().pipe(takeUntil(this.destroy$)).subscribe((charts)=>{
      this.savedCharts$ = charts;
      this.cd.markForCheck();
    });
  }

  public addPanel(): Observable<unknown> {
    return this.filterSystem
      .updateSessionData({
        workspace: [
          ...this.filterSystem.sessionData.workspace,
          {
            id: guid(),
            title: this.form.value.title,
            chartName: this.form.value.chart,
            width: 14,
            height: 8,
          } as Panel,
        ],
      })
      .pipe(
        tap(() => {
          this.bottomSheetRef.dismiss();
        })
      );
  }

 // public savedCharts(): string[] {
  //   console.log("charts:",this.savedCharts$)
  //   if (!this.savedCharts$) {
  //     this.filterSystem.loadSavedCharts()
  //       .subscribe((val) => {console.log("HTTP Returned:",val);this.savedCharts$ = val});
  //     this.cd.detectChanges();
  //   }
  //   console.log("charts after call:",this.savedCharts$)
  //   return this.savedCharts$;
  // }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
