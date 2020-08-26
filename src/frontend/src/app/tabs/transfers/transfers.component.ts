import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { PageNumbers } from 'src/app/services/chart.service';
import { FormControl, FormGroup } from '@angular/forms';
import { map, startWith, debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-transfers',
  templateUrl: './transfers.component.html',
  styles: [],
})
export class TransfersComponent {
  public readonly pageSizes = [5, 10, 20, 30, 50, 100, 200];

  public readonly pageForm = new FormGroup({
    page: new FormControl(1),
    pageSize: new FormControl(this.pageSizes[2]),
  });

  public readonly transfersPagination: Observable<PageNumbers> = this.pageForm.valueChanges.pipe(
    debounceTime(400),
    map((pageData) => ({
      page: pageData.page,
      pageSize: pageData.pageSize,
    })),
    startWith({ page: this.pageForm.value.page, pageSize: this.pageForm.value.pageSize })
  );

  public totalPages = 1;
}
