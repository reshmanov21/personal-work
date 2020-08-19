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
import { Subject, Unsubscribable, combineLatest } from 'rxjs';
import { takeUntil, filter, take, map } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { AppConfigService } from 'src/app/services/app-config.service';

import { BookmarksComponent } from 'src/app/components/bookmarks/bookmarks.component';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component-spec';
import { FilterPortalComponent } from 'src/app/components/filters/filter-portal/filter-portal.component';
import { SearchFilter } from 'src/app/models/search-filter';
import { FilterRange } from 'src/app/models/filter-range';
import { DurationToTimePipe } from 'src/app/pipes/duration-to-time.pipe';
import { FilterComponent } from 'src/app/components/filters/filter/filter.component';
import { RangeFilterComponent } from 'src/app/components/filters/range-filter/range-filter.component';
import { ListFilterComponent } from 'src/app/components/filters/list-filter/list-filter.component';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';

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

      ref.instance.name = name;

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
export class FiltersComponent implements OnInit, OnDestroy {
  faPlus = faPlus;
  faTimes = faTimes;
  faEraser = faEraser;
  faUser = faUser;

  private timePipe = new DurationToTimePipe();
  private readonly destroy$ = new Subject<void>();

  public readonly filtersLoading$ = combineLatest([
    this.filtersService.filtersLoading$,
    this.dictionary.loaded$,
  ]).pipe(map(([loading, _]) => loading));

  public filterMenu: FilterMenuItem[];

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
    [filterLabel: string]: {
      outlet: PortalOutlet;
      instance: FilterPortalComponent;
      subscription: Unsubscribable;
    };
  } = {};

  constructor(
    private config: AppConfigService,
    public filtersService: FiltersService,
    public auth: AuthService,
    private bottomSheet: MatBottomSheet,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef,
    private dictionary: DataDictionaryService
  ) {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    dictionary.loaded$.pipe(take(1)).subscribe(() => {
      this.filterMenu = [
        searchFilter(this.dictionary.aliasOf.call_queue, () =>
          Object.values(this.filtersService.filters.call_queue)
        ),
        searchFilter(this.dictionary.aliasOf.business_line, () =>
          Object.values(this.filtersService.filters.business_line)
        ),
        seperator(),
        searchFilter(this.dictionary.aliasOf.call_day_of_week, () =>
          Object.values(this.filtersService.filters.call_day_of_week)
        ),
        rangeFilter(
          this.dictionary.aliasOf.call_recording_duration_secs,
          () => this.filtersService.duration,
          'seconds',
          's',
          (duration) => this.timePipe.transform(duration)
        ),
        seperator(),
        searchFilter(this.dictionary.aliasOf.call_group, () =>
          Object.values(this.filtersService.filters.call_group)
        ),
        searchFilter(this.dictionary.aliasOf.call_supervisor, () =>
          Object.values(this.filtersService.filters.call_supervisor)
        ),
        searchFilter(this.dictionary.aliasOf.agent_name, () =>
          Object.values(this.filtersService.filters.agent_name)
        ),
        searchFilter(this.dictionary.aliasOf.call_market, () =>
          Object.values(this.filtersService.filters.call_market)
        ),
        searchFilter(this.dictionary.aliasOf.customer_region, () =>
          Object.values(this.filtersService.filters.customer_region)
        ),
        searchFilter(this.dictionary.aliasOf.call_site, () =>
          Object.values(this.filtersService.filters.call_site)
        ),
        searchFilter(this.dictionary.aliasOf.customer_state, () =>
          Object.values(this.filtersService.filters.customer_state)
        ),
        seperator(),
        clearableFilter(
          this.dictionary.aliasOf.rcc_name,
          RccsFilterComponent,
          () =>
            Object.values(this.filtersService.filters.rcc_name).some((x) => x.selected) ||
            !!this.filtersService.rccHit ||
            !!this.filtersService.rccPresent ||
            !!this.filtersService.rccRequired
        ),
        clearableFilter(
          this.dictionary.aliasOf.motive,
          MotivesFilterComponent,
          () =>
            Object.values(this.filtersService.filters.call_motive_a).some((x) => x.selected) ||
            Object.values(this.filtersService.filters.call_motive_b).some((x) => x.selected)
        ),
        seperator(),
        rangeFilter(this.dictionary.aliasOf.sentiment, () => this.filtersService.sentiment),
        rangeFilter(
          this.dictionary.aliasOf.transfer_count,
          () => this.filtersService.transferCount
        ),
        seperator(),
        searchFilter(this.dictionary.aliasOf.call_direction, () =>
          Object.values(this.filtersService.filters.call_direction)
        ),
        searchFilter(this.dictionary.aliasOf.from_queue, () =>
          Object.values(this.filtersService.filters.from_queue)
        ),
        searchFilter(this.dictionary.aliasOf.to_queue, () =>
          Object.values(this.filtersService.filters.to_queue)
        ),
        searchFilter(this.dictionary.aliasOf.interaction_type, () =>
          Object.values(this.filtersService.filters.interaction_type)
        ),
        seperator(),
        searchFilter(this.dictionary.aliasOf.slact, () =>
          Object.values(this.filtersService.filters.slact)
        ),
        searchFilter(this.dictionary.aliasOf.order_record_type, () =>
          Object.values(this.filtersService.filters.order_record_type)
        ),
        searchFilter(this.dictionary.aliasOf.speed, () =>
          Object.values(this.filtersService.filters.speed)
        ),
        seperator(),
        listFilter(
          this.dictionary.aliasOf.customer_number,
          () => this.filtersService.customerNumbers
        ),
        listFilter(this.dictionary.aliasOf.call_ani, () => this.filtersService.callAnis),
        listFilter(this.dictionary.aliasOf.call_dnis, () => this.filtersService.callDnis),
        listFilter(this.dictionary.aliasOf.call_cti_id, () => this.filtersService.callCtiIds),
        listFilter(this.dictionary.aliasOf.call_xucid, () => this.filtersService.callXucIds),
        listFilter(
          this.dictionary.aliasOf.call_recording_id,
          () => this.filtersService.callRecordingIds
        ),
      ];
    });
  }

  ngOnInit(): void {
    this.filtersService.filtersLoading$
      .pipe(
        filter((x) => x),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.destroyAllFilters();
      });

    combineLatest([this.filtersService.filterChanges$, this.dictionary.loaded$])
      .pipe(
        map(([filterChanges, _]) => filterChanges),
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
      instance: ref.instance,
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
