import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatBottomSheet, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet';
import { Observable } from 'rxjs';
import { Export } from 'src/app/models/filters-system';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import {
  ChartExportBottomSheetInjectionData,
  ChartExportComponent,
} from '../chart-export/chart-export.component';

import { merge } from 'lodash';

@Component({
  selector: 'app-export-edit',
  templateUrl: './export-edit.component.html',
  styles: [],
})
export class ExportEditComponent implements OnInit {
  public readonly form = new FormGroup({
    export_name: new FormControl('', [Validators.pattern(/^[\w\d]+$/), Validators.minLength(7)]),
    bookmark: new FormControl(''),
    alias_field_names: new FormControl(true),
    format: new FormControl('', [Validators.required]),
    frequency: new FormControl('', [Validators.required]),
    schedule: new FormControl(''),
    timezone: new FormControl(''),
    user_distribution_list: new FormGroup({ user_id: new FormControl([]) }),
    group_distribution_list: new FormGroup({ group: new FormControl([]) }),
  });

  public initialised$: Observable<unknown>;

  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) private readonly exportData: Export,
    private readonly bottomSheet: MatBottomSheet,
    public readonly filterSystem: InteractionFilterSystemService
  ) {
    exportData.user_distribution_list = exportData.user_distribution_list ?? { user_id: [] };
    exportData.group_distribution_list = exportData.group_distribution_list ?? { group: [] };

    this.form.patchValue(exportData);
  }

  ngOnInit(): void {
    this.initialised$ = this.filterSystem.getExportFilterLists();
  }

  public save(): Observable<unknown> {
    if (!this.form.valid) {
      return;
    }

    return this.bottomSheet
      .open(ChartExportComponent, {
        data: {
          chartName: this.exportData.chart_name,
          overrides: {
            export_config: merge(this.exportData, this.form.value),
          },
        } as ChartExportBottomSheetInjectionData,
      })
      .afterDismissed();
  }
}
