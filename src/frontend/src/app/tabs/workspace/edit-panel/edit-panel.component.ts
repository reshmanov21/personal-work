import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { Panel } from 'src/app/models/workspace';
import { UserDataService } from 'src/app/services/user-data.service';

@Component({
  selector: 'app-edit-panel',
  templateUrl: './edit-panel.component.html',
  styles: [],
})
export class EditPanelComponent {
  public savePanelForm = new FormGroup({ title: new FormControl(this.data.title) });

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: Panel,
    public userDataService: UserDataService,
    private bottomSheetRef: MatBottomSheetRef
  ) {}

  public save(): void {
    this.data.title = this.savePanelForm.value.title;
    this.userDataService.updateUserData();
    this.bottomSheetRef.dismiss();
  }
}
