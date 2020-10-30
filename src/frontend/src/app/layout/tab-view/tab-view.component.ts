import { ChangeDetectorRef, Component, HostBinding } from '@angular/core';
import {
  faAngleDoubleLeft,
  faAngleDoubleRight,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from 'src/app/services/auth.service';
import { NavigationEnd, NavigationStart, Route, Router } from '@angular/router';
import { of, timer } from 'rxjs';
import { filter, switchMap, tap } from 'rxjs/operators';
import { routes } from 'src/app/app-routing.module';

@Component({
  selector: 'app-tab-view',
  templateUrl: './tab-view.component.html',
  styleUrls: ['./tab-view.component.scss'],
})
export class TabViewComponent {
  routes = routes;
  faSpinner = faSpinner;
  faAngleDoubleLeft = faAngleDoubleLeft;
  faAngleDoubleRight = faAngleDoubleRight;

  @HostBinding('class.collapsed')
  public collapsed = false;

  public isOpen: { [menu: string]: boolean } = {};
  public loading: { [menu: string]: boolean } = {};

  constructor(public auth: AuthService, private route: Router, private cd: ChangeDetectorRef) {
    this.collapsed = localStorage.getItem('navbar.collapsed') === 'true';

    this.route.events
      .pipe(
        filter(
          (e): e is NavigationStart | NavigationEnd =>
            e instanceof NavigationStart || e instanceof NavigationEnd
        ),
        tap(() => {
          this.loading = {};
        }),
        switchMap((e) => {
          if (e instanceof NavigationStart) {
            return timer(500).pipe(
              tap(() => {
                const item = routes.find((x) => e.url.startsWith('/' + x.path));
                this.loading[item.path] = true;

                console.log('changed?');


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
        this.loading = {};
      });
  }

  public toggleSidebar(): void {
    this.collapsed = !this.collapsed;
    localStorage.setItem('navbar.collapsed', this.collapsed.toString());
  }

  public subMenuFor(menu: Route): Route[] {
    return routes.filter((x) => x.data?.menu_group === menu.path);
  }
}
