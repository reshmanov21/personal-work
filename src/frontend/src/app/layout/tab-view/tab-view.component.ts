import { Component } from '@angular/core';
import { faHome, faTh, faSwatchbook, faRandom, faCropAlt, faCog } from '@fortawesome/free-solid-svg-icons';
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
  faCropAlt = faCropAlt;
  faRandom = faRandom;
  faCog = faCog;

  constructor(public auth: AuthService) {}
}
