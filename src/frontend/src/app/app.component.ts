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
import { ActivationEnd, NavigationEnd, Router } from '@angular/router';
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
  public loaded = false;
  public showSlowMessage = false;
  public showSlowLoadedMessage = false;
  public menuOpen = false;

  public filterSystem: FilterSystem = undefined;

  public shadow$: Observable<boolean>;

  @ViewChild(NgScrollbar)
  set scrollbarRef(v: NgScrollbar) {
    this.scroll.deregister(this.fakeScrollable);

    if (v) {
      this.shadow$ = v.scrolled.pipe(map((e) => e.target.scrollTop > 0));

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
    router: Router,
    el: ElementRef<HTMLElement>
  ) {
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
        tap((e) => {
          console.log('navigation', e);
          this.cd.markForCheck();
        }),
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
        this.loggedIn = true;
        this.cd.markForCheck();

        setTimeout(() => {
          this.showSlowLoadedMessage = true;
          this.cd.markForCheck();
        }, 3000);
      })
      .catch((reason) => {
        this.errorService.setError(
          401,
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
}
