import { ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { faClock, faTrash } from '@fortawesome/free-solid-svg-icons';
import { NgScrollbar } from 'ngx-scrollbar';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ExportEditComponent } from 'src/app/components/export-edit/export-edit.component';
import { Export, ExportSummary } from 'src/app/models/filters-system';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';

@Component({
  selector: 'app-exports',
  templateUrl: './exports.component.html',
  styleUrls: ['./exports.component.scss'],
})
export class ExportsComponent {
  faClock = faClock;
  faTrash = faTrash;

  @ViewChild(NgScrollbar)
  public scroll: NgScrollbar;

  constructor(
    public filterSystem: InteractionFilterSystemService,
    private bottomSheet: MatBottomSheet,
    private cd: ChangeDetectorRef
  ) {}

  public selectExport(name: string): void {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.filterSystem.getExport(name).subscribe((ex) => {
      this.bottomSheet.open(ExportEditComponent, { data: ex });
    });
  }

  public deleteExport(ex: ExportSummary): Observable<unknown> {
    return this.filterSystem.deleteExport(ex).pipe(tap(() => this.cd.markForCheck()));
  }

  public createLink(ex: ExportSummary): Observable<unknown> {
    return this.filterSystem.getExport(ex).pipe(tap(() => this.cd.markForCheck()));
  }
}
