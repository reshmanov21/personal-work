import {
  Component,
  AfterViewInit,
  OnInit,
  ViewChild,
  ElementRef,
  HostBinding,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import {
  faBars,
  faTimes,
  faSpinner,
  faUser,
  faAngleDown,
  faAngleUp,
  faQuestionCircle,
} from '@fortawesome/free-solid-svg-icons';
import { AuthService } from 'src/app/services/auth.service';
import { ErrorService } from './services/error.service';
import { NgScrollbar } from 'ngx-scrollbar';

import { versions } from 'src/environments/versions';
import { CdkScrollable, ScrollDispatcher } from '@angular/cdk/scrolling';
import { FilterSummary } from './models/interaction-summary';
import { EMPTY, NEVER, Observable } from 'rxjs';
import { filter, map, switchMap, take, tap } from 'rxjs/operators';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { AboutComponent } from './components/about/about.component';
import { FeedbackComponent } from './components/feedback/feedback.component';
import { AppConfigService } from './services/app-config.service';
import { ActivatedRoute, ActivationEnd, NavigationEnd, ParamMap, Router } from '@angular/router';
import { FilterSystem } from './models/filters-system';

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
  public loaded = false;
  public showSlowMessage = false;
  public showSlowLoadedMessage = false;
  public menuOpen = false;
  public queryParams = {};

  public filterSystem: FilterSystem = undefined;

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
      this.config.config.iam_endpoint +
      `/account?referrer=${this.config.config.client_id}&referrer_uri=${encodeURIComponent(
        location.href
      )}`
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
    private activatedRoute: ActivatedRoute

  ) {

    this.activatedRoute.queryParamMap.subscribe((params) => {
      console.log(params);
      this.queryParams = { clientid: params.get('clientid'), accountid: params.get('accountid') };
      // console.log("app sub params:", params, this.queryParams);
      this.updateQueryParams();
    });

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
          this.filterSystem = e.snapshot.data.filterSystem;

          if (this.filterSystem) {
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
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.showSlowMessage = true;
      this.cd.markForCheck();
    }, 5000);

    this.auth
      .startup()
      .then(() => {
        this.loggedIn = this.auth.isLoggedIn;
        this.authorized = this.auth.isAuthorized;
        this.cd.markForCheck();

        setTimeout(() => {
          this.showSlowLoadedMessage = true;
          this.cd.markForCheck();
        }, 3000);
      })
      .catch((reason) => {
        this.errorService.setError(
          'There was an issue in finding the authentication server, please let us know of this error if this persisits.',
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
    // console.log("0:", this.queryParams)
    let newParams = {}
      // let newParams = new URLSearchParams(window.location.search)
    if ((this.queryParams['clientid']  && this.queryParams['clientid'] != this.auth.selectedClientId)
      || ( this.queryParams['clientid'] && !this.queryParams['accountid'])
      || (this.queryParams['accountid'] && this.queryParams['accountid'] != this.auth.selectedAccountId)) {
        // console.log('1')
        if (this.auth.hasClientId(this.queryParams['clientid'])){
          // console.log('2')
          this.auth.selectedClientId = this.queryParams['clientid'];
          // this.filterSystem.reloadFilters();
        }
        else {
          // console.log('3')
          newParams['clientid'] = this.auth.selectedClientId;
          // newParams.set('clientid', this.auth.selectedClientId);
        }
        if (this.auth.hasAccountId(this.queryParams['accountid'])){
          // console.log('4')
          this.auth.selectedAccountId = this.queryParams['accountid'];
          // this.filterSystem.reloadFilters();
        }
        else {
          // console.log('5')
          newParams['accountid'] = this.auth.selectedAccountId;
          // newParams.set('accountid', this.auth.selectedAccountId);
        }
        // if (newParams.toString() != window.location.search){
        if (newParams.hasOwnProperty('clientid') || newParams.hasOwnProperty('accountid') ){
            // console.log("6 navigating", this.queryParams, newParams)
          this.router.navigate(['.'], { queryParams: newParams, queryParamsHandling: 'merge'});
          // history.replaceState(null, null, "?"+newParams.toString());
          // if (this.filterSystem) {
          //   console.log('updating filtersystems params')
          //   // this.filterSystem.queryParams = { 'clientid': newParams.get('clientid'), 'accountid': newParams.get('accountid') }
          // }
        }
    }
  }
}
