import { Component } from '@angular/core';
import { of, Observable } from 'rxjs';
import { PageNumbers } from 'src/app/services/chart.service';

import { DataDictionaryService } from 'src/app/services/data-dictionary.service';

@Component({
  selector: 'app-timelines',
  templateUrl: './timelines.component.html',
  styleUrls: ['./timelines.component.scss'],
})
export class TimelinesComponent {
  public readonly pagination: Observable<PageNumbers> = of({ page: 1, pageSize: 1_000_000 });

  constructor(public dictionary: DataDictionaryService) {}
}
