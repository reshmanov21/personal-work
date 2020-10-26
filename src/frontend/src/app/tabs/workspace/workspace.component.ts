import { Component, Inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  faChevronDown,
  faEdit,
  faEllipsisH,
  faTh,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { Panel } from 'src/app/models/workspace';

import { GridStackNode } from 'gridstack';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { EditPanelComponent } from './edit-panel/edit-panel.component';
import { AddNewPanelComponent } from './add-new-panel/add-new-panel.component';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import { Observable } from 'rxjs';
import { FILTER_SYSTEM } from 'src/app/filter-system-provider';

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
    public readonly filterSystem: InteractionFilterSystemService,
    private readonly bottomSheet: MatBottomSheet
  ) {}

  public trackByPanel(_index: number, panel: Panel): any {
    return panel.id;
  }

  public deletePanel(panel: Panel): void {
    const index = this.filterSystem.sessionData.workspace.indexOf(panel);
    this.filterSystem.sessionData.workspace.splice(index, 1);

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.filterSystem.updateSessionData().subscribe();
  }

  public thingChanged(nodes: GridStackNode[]): void {
    this.filterSystem.sessionData.workspace.forEach((tile) => {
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

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.filterSystem.updateSessionData().subscribe();
  }

  public editPanel(panel: Panel): void {
    this.bottomSheet.open(EditPanelComponent, { data: panel });
  }

  public addPanel(): void {
    this.bottomSheet.open(AddNewPanelComponent);
  }
}
