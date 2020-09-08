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

function searchFilter(
  name: string,
  filterSpecificify: () => FilterSpecificity,
  filters: () => SearchFilter[]
): FilterMenuItem {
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
      return filters().some((x) => x.selected) || filterSpecificify()[name] !== undefined;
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

function listFilter(
  name: string,
  filterSpecificify: () => FilterSpecificity,
  filters: () => string[]
): FilterMenuItem {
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
      return filters().length > 0 || filterSpecificify()[name] !== undefined;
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
        searchFilter(
          FilterNames.call_queue,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_queue)
        ),
        searchFilter(
          FilterNames.business_line,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.business_line)
        ),
        searchFilter(
          FilterNames.call_metadata_prefix,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_metadata_prefix)
        ),
        seperator(),
        searchFilter(
          FilterNames.call_day_of_week,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_day_of_week)
        ),
        rangeFilter(
          FilterNames.call_recording_duration_secs,
          () => this.filtersService.duration,
          'seconds',
          's',
          (duration) => this.timePipe.transform(duration)
        ),
        seperator(),
        searchFilter(
          FilterNames.call_group,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_group)
        ),
        searchFilter(
          FilterNames.call_supervisor,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_supervisor)
        ),
        searchFilter(
          FilterNames.agent_name,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.agent_name)
        ),
        searchFilter(
          FilterNames.call_market,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_market)
        ),
        searchFilter(
          FilterNames.customer_region,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.customer_region)
        ),
        searchFilter(
          FilterNames.call_site,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_site)
        ),
        searchFilter(
          FilterNames.customer_state,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.customer_state)
        ),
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
        searchFilter(
          FilterNames.call_motive_a,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_motive_a)
        ),
        searchFilter(
          FilterNames.call_motive_b,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_motive_b)
        ),
        seperator(),
        rangeFilter(FilterNames.sentiment, () => this.filtersService.sentiment),
        rangeFilter(FilterNames.transfer_count, () => this.filtersService.transferCount),
        seperator(),
        searchFilter(
          FilterNames.call_direction,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.call_direction)
        ),
        searchFilter(
          FilterNames.from_queue,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.from_queue)
        ),
        searchFilter(
          FilterNames.to_queue,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.to_queue)
        ),
        searchFilter(
          FilterNames.interaction_type,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.interaction_type)
        ),
        seperator(),
        searchFilter(
          FilterNames.slact,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.slact)
        ),
        searchFilter(
          FilterNames.order_record_type,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.order_record_type)
        ),
        searchFilter(
          FilterNames.speed,
          () => this.filtersService.filterSpecificity,
          () => Object.values(this.filtersService.filters.speed)
        ),
        seperator(),
        listFilter(
          FilterNames.customer_number,
          () => this.filtersService.filterSpecificity,
          () => this.filtersService.customerNumbers
        ),
        listFilter(
          FilterNames.call_ani,
          () => this.filtersService.filterSpecificity,
          () => this.filtersService.callAnis
        ),
        listFilter(
          FilterNames.call_dnis,
          () => this.filtersService.filterSpecificity,
          () => this.filtersService.callDnis
        ),
        listFilter(
          FilterNames.call_cti_id,
          () => this.filtersService.filterSpecificity,
          () => this.filtersService.callCtiIds
        ),
        listFilter(
          FilterNames.call_xucid,
          () => this.filtersService.filterSpecificity,
          () => this.filtersService.callXucIds
        ),
        listFilter(
          FilterNames.call_recording_id,
          () => this.filtersService.filterSpecificity,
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
