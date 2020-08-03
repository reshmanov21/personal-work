import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
  ComponentFactoryResolver,
  Injector,
  ApplicationRef,
  AfterViewInit,
} from '@angular/core';

import { ComponentPortal, ComponentType, DomPortalOutlet, PortalOutlet } from '@angular/cdk/portal';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { FiltersService } from 'src/app/services/filters.service';
import { loadingTap } from 'src/app/map-with-loading';

import { RccsFilterComponent } from 'src/app/components/filters/rccs-filter/rccs-filter.component';
import { MotivesFilterComponent } from 'src/app/components/filters/motives-filter/motives-filter.component';

import { faPlus, faTimes, faEraser, faUser } from '@fortawesome/free-solid-svg-icons';
import { Subject, Unsubscribable } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { AppConfigService } from 'src/app/services/app-config.service';

import { BookmarksComponent } from 'src/app/components/bookmarks/bookmarks.component';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component';
import { FilterPortalComponent } from 'src/app/components/filters/filter-portal/filter-portal.component';
import { SearchFilter } from 'src/app/models/search-filter';
import { FilterRange } from 'src/app/models/filter-range';
import { DurationToTimePipe } from 'src/app/pipes/duration-to-time.pipe';
import { FilterComponent } from 'src/app/components/filters/filter/filter.component';
import { RangeFilterComponent } from 'src/app/components/filters/range-filter/range-filter.component';
import { ListFilterComponent } from 'src/app/components/filters/list-filter/list-filter.component';

interface FilterMenuItem {
  seperator?: true;
  name?: string;
  create?(outlet: PortalOutlet): BaseFilterComponentSpec;
  filterShouldBeVisible?(): boolean;
}

function searchFilter(name: string, filters: () => SearchFilter[]): FilterMenuItem {
  return {
    name,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(FilterComponent);
      const ref = portal.attach(outlet);

      ref.instance.name = name;
      ref.instance.filters = filters();

      return ref.instance;
    },
    filterShouldBeVisible(): boolean {
      return filters().some((x) => x.selected);
    },
  };
}

function rangeFilter(
  name: string,
  range: () => FilterRange,
  measurement?: string,
  symbol?: string,
  measurementTransform?: (num: number) => string
): FilterMenuItem {
  return {
    name,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(RangeFilterComponent);
      const ref = portal.attach(outlet);

      ref.instance.name = name;
      ref.instance.range = range();
      ref.instance.measurement = measurement;
      ref.instance.symbol = symbol;
      ref.instance.measurementTransform = measurementTransform;

      return ref.instance;
    },
    filterShouldBeVisible(): boolean {
      const r = range();

      return !!r.from || !!r.to;
    },
  };
}

function listFilter(name: string, filters: () => string[]): FilterMenuItem {
  return {
    name,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(ListFilterComponent);
      const ref = portal.attach(outlet);

      ref.instance.name = name;
      ref.instance.filters = filters();

      return ref.instance;
    },
    filterShouldBeVisible(): boolean {
      return filters().length > 0;
    },
  };
}

function clearableFilter<T extends BaseFilterComponentSpec>(
  name: string,
  type: ComponentType<T>,
  filterShouldBeVisible: () => boolean
): FilterMenuItem {
  return {
    name,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(type);
      const ref = portal.attach(outlet);

      return ref.instance;
    },
    filterShouldBeVisible,
  };
}

function seperator(): FilterMenuItem {
  return { seperator: true };
}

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
    `,
  ],
})
export class FiltersComponent implements OnInit, AfterViewInit, OnDestroy {
  faPlus = faPlus;
  faTimes = faTimes;
  faEraser = faEraser;
  faUser = faUser;

  private timePipe = new DurationToTimePipe();
  private destroy$ = new Subject<void>();

  public filterMenu: FilterMenuItem[] = [
    searchFilter('Queues', () => this.filtersService.queues),
    searchFilter('Business Lines', () => this.filtersService.businessLines),
    seperator(),
    searchFilter('Days of the week', () => this.filtersService.daysOfTheWeek),
    rangeFilter(
      'Duration',
      () => this.filtersService.duration,
      'seconds',
      's',
      (duration) => this.timePipe.transform(duration)
    ),
    seperator(),
    searchFilter('Groups', () => this.filtersService.groups),
    searchFilter('Supervisors', () => this.filtersService.supervisors),
    searchFilter('Agents', () => this.filtersService.agents),
    searchFilter('Markets', () => this.filtersService.markets),
    searchFilter('Regions', () => this.filtersService.regions),
    searchFilter('Sites', () => this.filtersService.sites),
    searchFilter('States', () => this.filtersService.states),
    seperator(),
    clearableFilter(
      'RCCs',
      RccsFilterComponent,
      () =>
        this.filtersService.rccs.some((x) => x.selected) ||
        !!this.filtersService.rccHit ||
        !!this.filtersService.rccPresent ||
        !!this.filtersService.rccRequired
    ),
    clearableFilter(
      'Motives',
      MotivesFilterComponent,
      () =>
        this.filtersService.motivesA.some((x) => x.selected) ||
        this.filtersService.motivesB.some((x) => x.selected)
    ),
    seperator(),
    rangeFilter('Sentiment', () => this.filtersService.sentiment),
    rangeFilter('Transfers', () => this.filtersService.transferCount),
    seperator(),
    searchFilter('Direction', () => this.filtersService.directions),
    searchFilter('Types', () => this.filtersService.types),
    seperator(),
    listFilter('Customer Number', () => this.filtersService.customerNumbers),
    listFilter('Call ANI', () => this.filtersService.callAnis),
    listFilter('Call DNIS', () => this.filtersService.callDnis),
    listFilter('Call CTI ID', () => this.filtersService.callCtiIds),
    listFilter('Call XUCID', () => this.filtersService.callXucIds),
    listFilter('Call Recording ID', () => this.filtersService.callRecordingIds),
  ];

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

  public filters: {
    [filterLabel: string]: { outlet: PortalOutlet; subscription: Unsubscribable };
  } = {};

  constructor(
    private config: AppConfigService,
    public filtersService: FiltersService,
    public auth: AuthService,
    private bottomSheet: MatBottomSheet,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef
  ) {}

  ngOnInit(): void {
    this.filtersService.filtersLoading$
      .pipe(
        filter((x) => x),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.destroyAllFilters();
      });
  }

  ngAfterViewInit(): void {
    this.filtersService.filterChanges$
      .pipe(
        loadingTap(() => {
          this.filterMenu
            // if not exists and should be visible
            .filter((x) => !x.seperator && !this.filters[x.name] && x.filterShouldBeVisible())
            .forEach((f: FilterMenuItem) => {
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

  public createFilter(f: FilterMenuItem): void {
    const outletElement = document.createElement('section');
    this.filterOutlet.nativeElement.appendChild(outletElement);

    const outlet = new DomPortalOutlet(
      outletElement,
      this.componentFactoryResolver,
      this.appRef,
      this.injector
    );

    const portal = new ComponentPortal(FilterPortalComponent);
    const ref = outlet.attachComponentPortal(portal);
    ref.instance.createComponentFunction = f.create;

    this.filters[f.name] = {
      outlet,
      subscription: ref.instance.filterRemoved.pipe(takeUntil(this.destroy$)).subscribe(() => {
        const filterPortalOutlet = this.filters[f.name];
        filterPortalOutlet.subscription.unsubscribe();
        filterPortalOutlet.outlet.dispose();
        delete this.filters[f.name];

        this.filtersService.updateFilters();
      }),
    };
  }

  public clearFilters(): void {
    this.filtersService.clearFilters();
    this.destroyAllFilters();
  }

  private destroyAllFilters(): void {
    Object.values(this.filters).forEach((f) => {
      f.subscription.unsubscribe();
      f.outlet.dispose();
    });

    this.filters = {};
  }
}
