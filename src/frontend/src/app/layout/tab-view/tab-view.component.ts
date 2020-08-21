import { Component } from '@angular/core';
import {
  faHome,
  faUserClock,
  faTh,
  faSwatchbook,
  faRandom,
} from '@fortawesome/free-solid-svg-icons';
import { faChartBar, faComments, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-tab-view',
  templateUrl: './tab-view.component.html',
  styleUrls: ['./tab-view.component.scss'],
})
export class TabViewComponent {
  faComments = faComments;
  faHome = faHome;
  faLightbulb = faLightbulb;
  faChartBar = faChartBar;
  faTh = faTh;
  faSwatchbook = faSwatchbook;
  faRandom = faRandom;

  constructor(public auth: AuthService){}
}
