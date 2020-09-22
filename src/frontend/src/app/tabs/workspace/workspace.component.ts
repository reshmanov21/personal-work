import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  faChevronDown,
  faEdit,
  faEllipsisH,
  faTh,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { Panel } from 'src/app/models/workspace';

import { GridStackNode } from 'gridstack';
import { ChartService } from 'src/app/services/chart.service';
import { FormControl, Validators } from '@angular/forms';
import { UserDataService } from 'src/app/services/user-data.service';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { guid } from 'src/app/models/guid';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { EditPanelComponent } from './edit-panel/edit-panel.component';
import { AddNewPanelComponent } from './add-new-panel/add-new-panel.component';

@Component({
  selector: 'app-workspace',
  templateUrl: './workspace.component.html',
  styles: [``],
})
export class WorkspaceComponent {
  faTh = faTh;
  faTrash = faTrash;
  faEdit = faEdit;
  faChevronDown = faChevronDown;
  faEllipsisH = faEllipsisH;

  constructor(
    public chartService: ChartService,
    public userDataService: UserDataService,
    private bottomSheet: MatBottomSheet
  ) {}

  public trackByPanel(_index: number, panel: Panel): any {
    return panel.id;
  }

  public deletePanel(panel: Panel): void {
    const index = this.userDataService.currentUserData.workspace.indexOf(panel);
    this.userDataService.currentUserData.workspace.splice(index, 1);

    this.userDataService.updateUserData();
  }

  public thingChanged(nodes: GridStackNode[]): void {
    this.userDataService.currentUserData.workspace.forEach((tile) => {
      const node = nodes.find((x) => x.id === tile.id);

      if (!node) {
        return;
      }

      Object.assign(tile, {
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height,
      });
    });

    this.userDataService.updateUserData();
  }

  public editPanel(panel: Panel): void {
    this.bottomSheet.open(EditPanelComponent, { data: panel });
  }

  public addPanel(): void {
    this.bottomSheet.open(AddNewPanelComponent);
  }
}
