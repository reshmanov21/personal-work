import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
  ComponentFactoryResolver,
  Injector,
  ApplicationRef,
} from '@angular/core';

import { DomPortalOutlet } from '@angular/cdk/portal';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { FiltersService } from 'src/app/services/filters.service';
import { SpektrumService } from 'src/app/services/spektrum.service';
import { loadingTap } from 'src/app/map-with-loading';

import {
  faPlus,
  faTimes,
  faEraser,
  faUser,
  faSearch,
  faAngleLeft,
  faAngleRight,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, map } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { AppConfigService } from 'src/app/services/app-config.service';

import { BookmarksComponent } from 'src/app/components/bookmarks/bookmarks.component';
import { DataDictionaryService } from 'src/app/services/data-dictionary.service';

import { Filter } from 'src/app/models/filters';
import { FeedbackComponent } from 'src/app/components/feedback/feedback.component';
import { AboutComponent } from 'src/app/components/about/about.component';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styles: [
    `
      :host {
        display: flex;
        align-items: stretch;
        width: 100%;
      }

      ::ng-deep .filters .ng-scroll-content {
        display: block !important;
      }
    `,
  ],
})
export class FiltersComponent implements OnInit, OnDestroy {
  faPlus = faPlus;
  faTimes = faTimes;
  faEraser = faEraser;
  faUser = faUser;
  faSearch = faSearch;
  faAngleLeft = faAngleLeft;
  faAngleRight = faAngleRight;
  faSpinner = faSpinner;

  private readonly destroy$ = new Subject<void>();

  public readonly filtersLoading$ = combineLatest([
    this.filtersService.filtersLoading$,
    this.dictionary.loaded$,
  ]).pipe(map(([loading, _]) => loading));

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

  @ViewChild('filterOutlet')
  public filterOutlet: ElementRef<HTMLElement>;

  constructor(
    public dictionary: DataDictionaryService,
    public filtersService: FiltersService,
    public spektrum: SpektrumService,
    public auth: AuthService,
    private config: AppConfigService,
    private bottomSheet: MatBottomSheet,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef
  ) {}

  ngOnInit(): void {
    combineLatest([this.filtersService.filterChanges$, this.dictionary.loaded$])
      .pipe(
        map(([filterChanges, _]) => filterChanges),
        loadingTap(() => {
          this.filtersService.filters
            // if not exists and should be visible
            .filter((x) => !x.ref && x.shouldBeVisible)
            .forEach((f) => {
              this.createFilter(f);
            });
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public openBookmarks(): void {
    this.bottomSheet.open(BookmarksComponent);
  }

  public openOrCreateFilter(item: Filter): void {
    if (item.ref) {
      item.open();
    } else {
      this.createFilter(item);
    }
  }

  public createFilter(item: Filter): void {
    const outletElement = document.createElement('section');
    this.filterOutlet.nativeElement.appendChild(outletElement);

    const outlet = new DomPortalOutlet(
      outletElement,
      this.componentFactoryResolver,
      this.appRef,
      this.injector
    );

    item.createComponentInstance(outlet);
  }

  public submitFeedback(): void {
    this.bottomSheet.open(FeedbackComponent);
  }

  public about(): void {
    this.bottomSheet.open(AboutComponent);
  }
}
