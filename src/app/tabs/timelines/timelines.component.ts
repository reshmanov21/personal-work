import { Component } from '@angular/core';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { of, Observable } from 'rxjs';
import { Pagination } from 'src/app/models/filters-system';
import { InteractionFilterSystemService } from 'src/app/services/interaction-filter-system.service';

@Component({
  selector: 'app-timelines',
  templateUrl: './timelines.component.html',
  styleUrls: ['./timelines.component.scss'],
})
export class TimelinesComponent {
  faChevronDown = faChevronDown;

  public readonly pagination: Observable<Pagination> = of({ page: 1, pageSize: 1_000_000 });

  constructor(public readonly filterSystem: InteractionFilterSystemService) {}
}
