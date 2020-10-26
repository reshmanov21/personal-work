import { ChangeDetectorRef, Component, HostBinding, OnInit } from '@angular/core';
import {
  faHome,
  faTh,
  faSwatchbook,
  faRandom,
  faCropAlt,
  faCog,
  faAngleDoubleLeft,
  faAngleDoubleRight,
  IconDefinition,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import { faChartBar, faComments, faLightbulb } from '@fortawesome/free-regular-svg-icons';
import { AuthService } from 'src/app/services/auth.service';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { iif, Observable, of, timer } from 'rxjs';
import { delay, filter, switchMap, tap } from 'rxjs/operators';

interface MenuItem {
  name: string;
  route: string;
  role?: string;
}

interface Menu extends MenuItem {
  icon: IconDefinition;
  subMenu?: MenuItem[];
  loading?: boolean;
}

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
  faAngleDoubleLeft = faAngleDoubleLeft;
  faAngleDoubleRight = faAngleDoubleRight;
  faSpinner = faSpinner;

  public readonly menu: Menu[] = [
    { name: 'Workspace', icon: faTh, route: '/workspace', role: 'flags.insiders.workspace' },
    { name: 'Dashboard', icon: faHome, route: '/dashboard' },
    { name: 'Interactions', icon: faComments, route: '/interactions' },
    { name: 'Timelines', icon: faChartBar, route: '/timelines' },
    { name: 'Business Intelligence', icon: faLightbulb, route: '/business-intelligence' },
    { name: 'Transfers', icon: faRandom, route: '/transfers' },
    { name: 'Codeframe', icon: faCropAlt, route: '/codeframe' },
    {
      name: 'Chart Designer',
      icon: faSwatchbook,
      route: '/designer',
      role: 'flags.insiders.chart_designer',
    },
    {
      name: 'Admin Portal',
      icon: faCog,
      route: '/admin',
      role: 'admin',
      subMenu: [
        { name: 'Sessions', route: '/admin/sessions', role: 'admin' },
        { name: 'Data Dictionary', route: '/admin/data-dictionary', role: 'admin' },
      ],
    },
  ];

  @HostBinding('class.collapsed')
  public collapsed = false;

  public isOpen: { [menu: string]: boolean } = {};

  constructor(public auth: AuthService, private route: Router, private cd: ChangeDetectorRef) {
    this.collapsed = localStorage.getItem('navbar.collapsed') === 'true';

    this.route.events
      .pipe(
        filter(
          (e): e is NavigationStart | NavigationEnd =>
            e instanceof NavigationStart || e instanceof NavigationEnd
        ),
        tap(() => {
          for (const menuItem of this.menu) {
            menuItem.loading = undefined;
          }
        }),
        switchMap((e) => {
          if (e instanceof NavigationStart) {
            return timer(500).pipe(
              tap(() => {
                const item = this.menu.find((x) => e.url.startsWith(x.route));
                item.loading = true;

                this.cd.detectChanges();
              })
            );
          } else {
            return of(e);
          }
        })
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(() => {
        this.isOpen = {};
      });
  }

  public toggleSidebar(): void {
    this.collapsed = !this.collapsed;
    localStorage.setItem('navbar.collapsed', this.collapsed.toString());
  }
}
