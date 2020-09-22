import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { guid } from 'src/app/models/guid';
import { Panel } from 'src/app/models/workspace';
import { ChartService } from 'src/app/services/chart.service';
import { UserDataService } from 'src/app/services/user-data.service';

@Component({
  selector: 'app-add-new-panel',
  templateUrl: './add-new-panel.component.html',
  styles: [],
})
export class AddNewPanelComponent {
  public form = new FormGroup({
    chart: new FormControl('', Validators.required),
    title: new FormControl(),
  });

  constructor(
    public chartService: ChartService,
    public userDataService: UserDataService,
    private bottomSheetRef: MatBottomSheetRef
  ) {}

  public addPanel(): void {
    this.userDataService.updateUserData({
      workspace: [
        ...this.userDataService.currentUserData.workspace,
        {
          id: guid(),
          title: this.form.value.title,
          chartName: this.form.value.chart,
          width: 14,
          height: 8,
        } as Panel,
      ],
    });

    this.bottomSheetRef.dismiss();
  }
}
