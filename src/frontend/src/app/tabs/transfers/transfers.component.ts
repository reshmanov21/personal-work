import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { PageNumbers } from 'src/app/services/chart.service';
import { FormControl } from '@angular/forms';
import { map, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-transfers',
  templateUrl: './transfers.component.html',
  styles: [],
})
export class TransfersComponent {
  public readonly pageSizes = [5, 10, 20, 30, 50];
  public readonly pageSize = new FormControl(this.pageSizes[2]);
  public readonly transfersPagination: Observable<PageNumbers> = this.pageSize.valueChanges.pipe(
    map((pageSize) => ({
      page: 1,
      pageSize,
    })),
    startWith({ page: 1, pageSize: this.pageSize.value })
  );
}
