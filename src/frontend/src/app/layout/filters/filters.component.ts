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

import {
  faPlus,
  faTimes,
  faEraser,
  faUser,
  faSearch,
  IconDefinition,
  faTasks,
  faArrowsAltH,
  faICursor,
  faFilter,
  faAngleLeft,
  faAngleRight,
} from '@fortawesome/free-solid-svg-icons';
import { Subject, Unsubscribable, combineLatest } from 'rxjs';
import { takeUntil, filter, take, map } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth.service';
import { AppConfigService } from 'src/app/services/app-config.service';

import { BookmarksComponent } from 'src/app/components/bookmarks/bookmarks.component';
import { BaseFilterComponentSpec } from 'src/app/models/filter-component-spec';
import { FilterPortalComponent } from 'src/app/components/filters/filter-portal/filter-portal.component';
import { FilterRange } from 'src/app/models/filter-range';
import { DurationToTimePipe } from 'src/app/pipes/duration-to-time.pipe';
import { FilterComponent } from 'src/app/components/filters/filter/filter.component';
import { RangeFilterComponent } from 'src/app/components/filters/range-filter/range-filter.component';
import { ListFilterComponent } from 'src/app/components/filters/list-filter/list-filter.component';
import { DataDictionaryService, FilterNames } from 'src/app/services/data-dictionary.service';
import { FormControl } from '@angular/forms';

import Fuse from 'fuse.js';

interface FilterMenuItem {
  name: string;
  alias: string;
  icon: IconDefinition;
  create(outlet: PortalOutlet): BaseFilterComponentSpec;
  filterShouldBeVisible(): boolean;
}

function rangeFilter(
  name: string,
  alias: string,
  range: () => FilterRange,
  measurement?: string,
  symbol?: string,
  measurementTransform?: (num: number) => string
): FilterMenuItem {
  return {
    name,
    alias,
    icon: faArrowsAltH,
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

function clearableFilter<T extends BaseFilterComponentSpec>(
  name: string,
  alias: string,
  type: ComponentType<T>,
  filterShouldBeVisible: () => boolean
): FilterMenuItem {
  return {
    name,
    alias,
    icon: faFilter,
    create(outlet): BaseFilterComponentSpec {
      const portal = new ComponentPortal(type);
      const ref = portal.attach(outlet);

      ref.instance.name = name;

      return ref.instance;
    },
    filterShouldBeVisible,
  };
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

  private timePipe = new DurationToTimePipe();
  private readonly destroy$ = new Subject<void>();

  public readonly filtersLoading$ = combineLatest([
    this.filtersService.filtersLoading$,
    this.dictionary.loaded$,
  ]).pipe(map(([loading, _]) => loading));

  public filterMenuFilterControl = new FormControl();
  public filterMenu: FilterMenuItem[];

  public filteredFilterMenu$ = this.filterMenuFilterControl.valueChanges.pipe(
    map((value) => {
      if (!!value) {
        return new Fuse(this.filterMenu, {
          threshold: 0.2,
          keys: ['alias', 'name'],
        })
          .search(value)
          .map((x) => x.item);
      } else {
        return this.filterMenu;
      }
    })
  );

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
    filtersService.filtersLoading$
      .pipe(
        filter((x) => x === false),
        take(1)
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(() => {
        this.filterMenu = [
          clearableFilter(
            FilterNames.rcc_name,
            dictionary.aliasOf[FilterNames.rcc_name],
            RccsFilterComponent,
            () =>
              this.filtersService.filterSpecificity.rcc_name !== undefined ||
              Object.values(this.filtersService.filters.rcc_name).some((x) => x.selected) ||
              !!this.filtersService.rccHit ||
              !!this.filtersService.rccPresent ||
              !!this.filtersService.rccRequired
          ),
          rangeFilter(
            FilterNames.call_recording_duration_secs,
            dictionary.aliasOf[FilterNames.call_recording_duration_secs],
            () => this.filtersService.rangeFilters.call_recording_duration_secs,
            'seconds',
            's',
            (duration) => this.timePipe.transform(duration)
          ),
        ];

        this.filterMenu.push(
          ...Object.keys(this.filtersService.filters)
            .filter((x) => !this.filterMenu.some((customFilters) => customFilters.name === x))
            .map((x: FilterNames) => ({
              name: x,
              alias: dictionary.aliasOf[x],
              icon: faTasks,
              create(outlet: PortalOutlet): BaseFilterComponentSpec {
                const portal = new ComponentPortal(FilterComponent);
                const ref = portal.attach(outlet);

                ref.instance.name = x;
                ref.instance.filters = Object.values(filtersService.filters[x]);

                return ref.instance;
              },
              filterShouldBeVisible(): boolean {
                return (
                  Object.values(filtersService.filters[x]).some((f) => f.selected) ||
                  filtersService.filterSpecificity[x] !== undefined
                );
              },
            })),
          ...Object.keys(this.filtersService.rangeFilters)
            .filter((x) => !this.filterMenu.some((customFilters) => customFilters.name === x))
            .map((x) =>
              rangeFilter(x, dictionary.aliasOf[x], () => this.filtersService.rangeFilters[x])
            ),
          ...Object.keys(this.filtersService.listFilters)
            .filter((x) => !this.filterMenu.some((customFilters) => customFilters.name === x))
            .map((x: FilterNames) => ({
              name: x,
              alias: dictionary.aliasOf[x],
              icon: faICursor,
              create(outlet): BaseFilterComponentSpec {
                const portal = new ComponentPortal(ListFilterComponent);
                const ref = portal.attach(outlet);

                ref.instance.name = x;
                ref.instance.filters = filtersService.listFilters[x];

                return ref.instance;
              },
              filterShouldBeVisible(): boolean {
                return (
                  filtersService.listFilters[x].length > 0 ||
                  filtersService.filterSpecificity[x] !== undefined
                );
              },
            }))
        );

        this.filterMenu.sort((a, b) =>
          (dictionary.aliasOf[a.name] as string).localeCompare(dictionary.aliasOf[b.name])
        );

        this.filterMenuFilterControl.setValue('');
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
            .filter((x) => !this.filters[x.name] && x.filterShouldBeVisible())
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

  public openOrCreateFilter(item: FilterMenuItem): void {
    this.filters[item.name]
      ? this.filters[item.name].instance.openPopup()
      : this.createFilter(item);
  }

  public createFilter(item: FilterMenuItem): void {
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
    ref.instance.name = item.name;
    ref.instance.createComponentFunction = item.create;

    this.filters[item.name] = {
      outlet,
      instance: ref.instance,
      subscription: ref.instance.filterRemoved.pipe(takeUntil(this.destroy$)).subscribe(() => {
        const filterPortalOutlet = this.filters[item.name];
        filterPortalOutlet.subscription.unsubscribe();
        filterPortalOutlet.outlet.dispose();
        delete this.filters[item.name];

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
