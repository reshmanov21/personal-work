import { Component, Inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { FilterSystem } from 'src/app/models/filters-system';
import { Panel } from 'src/app/models/workspace';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';

@Component({
  selector: 'app-edit-panel',
  templateUrl: './edit-panel.component.html',
  styles: [],
})
export class EditPanelComponent {
  public savePanelForm = new FormGroup({ title: new FormControl(this.data.title) });

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: Panel,
    public readonly filterSystem: InteractionFilterSystemService,
    private readonly bottomSheetRef: MatBottomSheetRef
  ) {}

  public save(): Observable<unknown> {
    this.data.title = this.savePanelForm.value.title;

    return this.filterSystem.updateSessionData().pipe(tap(() => this.bottomSheetRef.dismiss()));
  }
}
