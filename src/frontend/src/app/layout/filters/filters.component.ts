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

import { ComponentPortal, ComponentType, DomPortalOutlet, PortalOutlet } from '@angular/cdk/portal';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { FiltersService } from 'src/app/services/filters.service';
import { SpektrumService } from 'src/app/services/spektrum.service';
import { loadingTap } from 'src/app/map-with-loading';

import { RccsFilterComponent } from 'src/app/components/filters/rccs-filter/rccs-filter.component';

import { faPlus, faTimes, faEraser, faUser, faSearch } from '@fortawesome/free-solid-svg-icons';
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
import { FilterSpecificity } from 'src/app/models/filter-specificity';

interface FilterMenuItem {
  seperator?: true;
  name?: string;
  create?(outlet: PortalOutlet): BaseFilterComponentSpec;
  filterShouldBeVisible?(): boolean;
}

function searchFilter(name: FilterNames, filtersService: () => FiltersService): FilterMenuItem {
  return {
    name,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(FilterComponent);
      const ref = portal.attach(outlet);

      ref.instance.name = name;
      ref.instance.filters = Object.values(filtersService().filters[name]);

      return ref.instance;
    },
    filterShouldBeVisible(): boolean {
      return (
        Object.values(filtersService().filters[name]).some((x) => x.selected) ||
        filtersService().filterSpecificity[name] !== undefined
      );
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

      return r.from !== undefined || r.to !== undefined;
    },
  };
}

function listFilter(name: FilterNames, filterService: () => FiltersService): FilterMenuItem {
  return {
    name,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(ListFilterComponent);
      const ref = portal.attach(outlet);

      ref.instance.name = name;
      ref.instance.filters = filterService().dyanamicFilters[name];

      return ref.instance;
    },
    filterShouldBeVisible(): boolean {
      return (
        filterService().dyanamicFilters[name].length > 0 ||
        filterService().filterSpecificity[name] !== undefined
      );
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
  faSearch = faSearch;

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
    public dictionary: DataDictionaryService,
    public filtersService: FiltersService,
    public spektrum: SpektrumService,
    public auth: AuthService,
    private config: AppConfigService,
    private bottomSheet: MatBottomSheet,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef
  ) {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    dictionary.loaded$.pipe(take(1)).subscribe(() => {
      this.filterMenu = [
        searchFilter(FilterNames.call_queue, () => this.filtersService),
        searchFilter(FilterNames.business_line, () => this.filtersService),
        searchFilter(FilterNames.call_metadata_prefix, () => this.filtersService),
        seperator(),
        searchFilter(FilterNames.call_day_of_week, () => this.filtersService),
        rangeFilter(
          FilterNames.call_recording_duration_secs,
          () => this.filtersService.duration,
          'seconds',
          's',
          (duration) => this.timePipe.transform(duration)
        ),
        seperator(),
        searchFilter(FilterNames.call_group, () => this.filtersService),
        searchFilter(FilterNames.call_supervisor, () => this.filtersService),
        searchFilter(FilterNames.agent_name, () => this.filtersService),
        searchFilter(FilterNames.call_market, () => this.filtersService),
        searchFilter(FilterNames.customer_region, () => this.filtersService),
        searchFilter(FilterNames.call_site, () => this.filtersService),
        searchFilter(FilterNames.customer_state, () => this.filtersService),
        seperator(),
        clearableFilter(
          FilterNames.rcc_name,
          RccsFilterComponent,
          () =>
            this.filtersService.filterSpecificity.rcc_name !== undefined ||
            Object.values(this.filtersService.filters.rcc_name).some((x) => x.selected) ||
            !!this.filtersService.rccHit ||
            !!this.filtersService.rccPresent ||
            !!this.filtersService.rccRequired
        ),
        searchFilter(FilterNames.call_motive_a, () => this.filtersService),
        searchFilter(FilterNames.call_motive_b, () => this.filtersService),
        seperator(),
        rangeFilter(FilterNames.sentiment, () => this.filtersService.sentiment),
        rangeFilter(FilterNames.transfer_count, () => this.filtersService.transferCount),
        seperator(),
        searchFilter(FilterNames.call_direction, () => this.filtersService),
        searchFilter(FilterNames.from_queue, () => this.filtersService),
        searchFilter(FilterNames.to_queue, () => this.filtersService),
        searchFilter(FilterNames.interaction_type, () => this.filtersService),
        seperator(),
        searchFilter(FilterNames.slact, () => this.filtersService),
        searchFilter(FilterNames.order_record_type, () => this.filtersService),
        searchFilter(FilterNames.speed, () => this.filtersService),
        seperator(),
        listFilter(FilterNames.customer_number, () => this.filtersService),
        listFilter(FilterNames.call_ani, () => this.filtersService),
        listFilter(FilterNames.call_dnis, () => this.filtersService),
        listFilter(FilterNames.call_cti_id, () => this.filtersService),
        listFilter(FilterNames.call_xucid, () => this.filtersService),
        listFilter(FilterNames.call_recording_id, () => this.filtersService),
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
    ref.instance.name = f.name;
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
