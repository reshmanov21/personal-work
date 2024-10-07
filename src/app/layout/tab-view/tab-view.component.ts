import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostBinding,
  Input,
  Output,
} from '@angular/core';
import {
  faAngleDoubleLeft,
  faAngleDoubleRight,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from 'src/app/services/auth.service';
import { ActivatedRoute, NavigationEnd, NavigationStart, Route, Router } from '@angular/router';
import { of, timer } from 'rxjs';
import { filter, switchMap, tap } from 'rxjs/operators';
import { routes } from 'src/app/app-routing.module';
import { UserSettingsService } from 'src/app/services/user-settings.service';
import { AppConfigService } from 'src/app/services/app-config.service';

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

  @HostBinding('class.open')
  @Input()
  public open: boolean;

  @Output()
  public openChange = new EventEmitter<boolean>();

  @HostBinding('class.collapsed')
  public get collapsed(): boolean {
    return this.settings.settings.default.navbar_collapsed;
  }

  public isOpen: { [menu: string]: boolean } = {};
  public loading: { [menu: string]: boolean } = {};
  public queryParams = {};

  constructor(
    public readonly auth: AuthService,
    private readonly settings: UserSettingsService,
    private readonly route: Router,
    private readonly cd: ChangeDetectorRef,
    private activatedRoute: ActivatedRoute
  ) {

    this.activatedRoute.queryParamMap.subscribe((params) => {
      this.queryParams = { clientid: params.get('clientid'), accountid: params.get('accountid') };
      // console.log("tab-view params:", this.queryParams)
    });

    if (this.auth.onlyAnalyticsDashboard) {
      this.routes = this.routes.filter((route) =>
        ["analytics-dashboard", "access-denied", "**"].includes(route.path)
      );
    }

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
                const item = routes.find((x) =>
                  e.url.startsWith("/" + x.path)
                );
                this.loading[item.path] = true;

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
    this.settings.settings.default.navbar_collapsed = !this.settings.settings.default
      .navbar_collapsed;

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.settings.saveUserSettings().subscribe(() => this.cd.markForCheck());
  }

  public subMenuFor(menu: Route): Route[] {
    return routes.filter((x) => x.data?.menu_group === menu.path);
  }

  public closeMenu(): void {
    this.open = false;
    this.openChange.emit(false);
    this.cd.markForCheck();
  }
}
