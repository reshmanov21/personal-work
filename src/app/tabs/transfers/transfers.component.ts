import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { Observable } from 'rxjs';
import { FormControl, FormGroup } from '@angular/forms';
import { map, startWith, debounceTime, switchMap, tap } from 'rxjs/operators';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';
import { Pagination } from 'src/app/models/filters-system';

@Component({
  selector: 'app-transfers',
  templateUrl: './transfers.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransfersComponent {
  public readonly pageSizes = [5, 10, 20, 30, 50, 100, 200];

  public readonly pageForm = new FormGroup({
    page: new FormControl(1),
    pageSize: new FormControl(this.pageSizes[2]),
  });

  public readonly transfersPagination: Observable<
    Pagination
  > = this.filterSystem.filtersUpdated$.pipe(
    tap(() => this.pageForm.setValue({ ...this.pageForm.value, page: 1 }, { emitEvent: false })),
    switchMap(() =>
      this.pageForm.valueChanges.pipe(
        debounceTime(400),
        map((pageData) => ({
          page: pageData.page,
          pageSize: pageData.pageSize,
        })),
        startWith({ page: this.pageForm.value.page, pageSize: this.pageForm.value.pageSize })
      )
    )
  );

  public totalPages = 1;

  constructor(
    public readonly filterSystem: InteractionFilterSystemService,
    private cd: ChangeDetectorRef
  ) {}
}
