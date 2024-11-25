import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  SecurityContext,
  ViewChild
} from '@angular/core';
import {
  faAngleDown,
  faAngleUp,
  faBars,
  faQuestionCircle,
  faSpinner,
  faTimes,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { NgScrollbar } from 'ngx-scrollbar';
import { AuthService } from 'src/app/services/auth.service';
import { ErrorService } from './services/error.service';


import { CdkScrollable, ScrollDispatcher } from '@angular/cdk/scrolling';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, ActivationEnd, NavigationEnd, Router } from '@angular/router';
import { isEmpty } from 'lodash';
import { EMPTY, Observable } from 'rxjs';
import { filter, map, switchMap, take, tap } from 'rxjs/operators';
import { versions } from 'src/environments/versions';
import { AboutComponent } from './components/about/about.component';
import { ClientPickerComponent } from './components/clientpicker/client-picker.component';
import { FeedbackComponent } from './components/feedback/feedback.component';
import { FilterSystem } from './models/filters-system';
import { FilterSummary } from './models/interaction-summary';
import { SafePipe } from './safe.pipe';
import { AppConfigService } from './services/app-config.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit, AfterViewInit {
  faBars = faBars;
  faTimes = faTimes;
  faSpinner = faSpinner;
  faUser = faUser;
  faAngleDown = faAngleDown;
  faAngleUp = faAngleUp;
  faQuestionCircle = faQuestionCircle;

  private fakeScrollable: any;

  public loggedIn = false;
  public authorized = false;
  public isAgent = false;
  public loaded = false;
  public showSlowMessage = false;
  public showSlowLoadedMessage = false;
  public menuOpen = false;
  public queryParams = {};
  public analyticsDashboardFlag = false;
  public filterSystem: FilterSystem = undefined;
  public onlyAnalytics: boolean = false

  public shadow$: Observable<boolean>;

  @ViewChild(NgScrollbar)
  set scrollbarRef(v: NgScrollbar) {
    this.scroll.deregister(this.fakeScrollable);

    if (v) {
      this.shadow$ = v.scrolled.pipe(map((e) => (e.target instanceof Element) && (e.target as Element).scrollTop > 0));

      this.fakeScrollable = {
        elementScrolled: () => v.scrolled,
        getElementRef: () => v as ElementRef,
      } as CdkScrollable;

      this.scroll.register(this.fakeScrollable);
    }
  }

  public get userAccountLink(): string {
    return (
      this.config.config.iam_endpoint.substring(0, this.config.config.iam_endpoint.indexOf("/", 8)) + '/enduser/settings'
    );
  }

  public get userManageLink(): string {
    return this.config.config.iam_endpoint.replace('realms', 'admin') + '/console';
  }

  constructor(
    public errorService: ErrorService,
    public auth: AuthService,
    public cd: ChangeDetectorRef,
    private bottomSheet: MatBottomSheet,
    private scroll: ScrollDispatcher,
    private config: AppConfigService,
    public router: Router,
    el: ElementRef<HTMLElement>,
    private activatedRoute: ActivatedRoute,
    public dialog: MatDialog,
    private domSanitizer: DomSanitizer
  ) {
    // const queryString = new URLSearchParams(window.location.search);
    // queryString.forEach((value, key) => {
    //   this.queryParams[key] = value;
    // });

    // this.updateQueryParams();
    // this.activatedRoute.queryParamMap.subscribe((params) => {
    //   console.log(params);
    //   this.queryParams = { clientid: params.get('clientid'), accountid: params.get('accountid') };
    //   // console.log("app sub params:", params, this.queryParams);
    //   this.updateQueryParams();
    // });

    router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        take(1)
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(() => {
        this.loaded = true;
        this.cd.markForCheck();
      });

    router.events
      .pipe(
        filter((e): e is ActivationEnd => e instanceof ActivationEnd),
        tap((e) => {

          this.analyticsDashboardFlag = e.snapshot.routeConfig.path == "analytics-dashboard";
          this.filterSystem = e.snapshot.data.filterSystem;

          if (this.filterSystem && !this.isAgent) {
            el.nativeElement.classList.add('filter-system');
          } else {
            el.nativeElement.classList.remove('filter-system');
          }

          this.cd.markForCheck();
        }),
        switchMap(() => this.filterSystem?.filtersUpdated$ || EMPTY)
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe();
  }

  ngOnInit(): void {
    document
      .getElementsByTagName('app-root')[0]
      ?.setAttribute('app-version', JSON.stringify(versions));
    this.onlyAnalytics = this.auth.onlyAnalyticsDashboard;
    if (this.onlyAnalytics) {
      document
        .getElementsByTagName('app-root')[0]
        ?.classList.add('only-analytics');
      // this.router.navigate(['/analytics-dashboard'], {
      //   queryParamsHandling: 'preserve',
      // });
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.showSlowMessage = true;
      this.cd.markForCheck();
    }, 5000);

    this.auth
      .startup()
      .then(() => {
        const queryString = new URLSearchParams(window.location.search);
        queryString.forEach((value, key) => {
          this.queryParams[key] = value;
        });
        if(isEmpty(this.queryParams)){
          if(this.config.config.default_client && this.auth.hasClientId(this.config.config.default_client)){
            this.queryParams['clientid'] = this.config.config.default_client;
          } else {
            this.queryParams['clientid'] = this.auth.permissions.clients[0].clientId;
          }
        }
        this.updateQueryParams();
        this.loggedIn = this.auth.isLoggedIn;
        this.authorized = this.auth.isAuthorized;
        this.isAgent = this.auth.isAgent;
        // console.log("is Agent in app.component.ts:", this.isAgent);
        this.cd.markForCheck();

        setTimeout(() => {
          this.showSlowLoadedMessage = true;
          this.cd.markForCheck();
        }, 3000);
      })
      .catch((reason) => {
        this.errorService.setError(
          'There was an issue in finding the authentication server, please let us know of this error if this persists.',
          {
            details: reason,
          }
        );
      });
  }

  public percent(value: FilterSummary): string {
    if (!value) {
      return '0%';
    }

    return Math.round((value.filter_records / value.total_records) * 100) + '%';
  }

  public submitFeedback(): void {
    this.bottomSheet.open(FeedbackComponent);
  }

  public about(): void {
    this.bottomSheet.open(AboutComponent);
  }

  public jumpToLogoPage(): void {
    if (this.config.config.ec_hostname != null) {
      window.location.href = this.config.config.ec_hostname;
    }
  }

  public updateQueryParams(): void {
    let newParams = {};
    if ((this.queryParams['clientid']  && this.queryParams['clientid'] != this.auth.selectedClientId)
      || ( this.queryParams['clientid'] && !this.queryParams['accountid'])
      || (this.queryParams['accountid'] && this.queryParams['accountid'] != this.auth.selectedAccountId)) {
      if (this.auth.permissions.clients.length > 0) {
        if (this.auth.hasClientId(this.queryParams['clientid'])) {
          this.auth.selectedClientId = this.queryParams['clientid'];
          newParams['clientid'] = this.auth.selectedClientId;
        } else {
          newParams['clientid'] = this.auth.selectedClientId;
        }
        if (this.auth.hasAccountId(this.queryParams['accountid'])) {
          this.auth.selectedAccountId = this.queryParams['accountid'];
          newParams['accountid'] = this.auth.selectedAccountId;
        } else {
          newParams['accountid'] = this.auth.selectedAccountId;
        }
      } 
      // else {
      //   this.auth.config.config.default_client = this.queryParams['clientid'];
      // }
      if (this.auth.selectedAccountId == null) {
        this.errorService.setError(
          'You do not have access to this client.'
        );
      } else if (newParams.hasOwnProperty('clientid') || newParams.hasOwnProperty('accountid') ){
        this.router.navigate(['.'], { queryParams: newParams, queryParamsHandling: 'merge'});
      }
    }
  }

  public selectClient(): void {
    if (this.auth.permissions.clients.length > 0) {
      let dialogRef = this.dialog.open(ClientPickerComponent, {
        minWidth: '300px',
        minHeight: '350px',
        data: {
          clients: this.auth.permissions.clients,
          selectedClientId: this.auth.selectedClientId
        }
      });

      dialogRef.afterClosed().subscribe(clientId => {
        const _clientId: string = clientId as string;
        if (_clientId != null && _clientId.length > 0) {
          let accountid = this.auth.permissions.clients.find(c => c.clientId === _clientId).accounts[0].accountId;
          let newParams = {};
          newParams['clientid'] = _clientId;
          newParams['accountid'] = accountid;
          this.router.navigate(['.'], { queryParams: newParams, queryParamsHandling: 'merge'});
          const url = window.location.origin + '/?clientid=' + encodeURIComponent(_clientId) + '&accountid=' + encodeURIComponent(accountid);
          const sanitizedUrl = this.domSanitizer.sanitize(
            SecurityContext.URL,
            url
          );
          if (sanitizedUrl) {
            window.location.href = sanitizedUrl;
          }
        }
      });
    }
  }
}
