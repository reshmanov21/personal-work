import { FilterCategory } from './filter-category';
import { DictionaryItem, FilterNames } from '../services/data-dictionary.service';
import { FilterRange } from './filter-range';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { ComponentPortal, ComponentType, PortalOutlet } from '@angular/cdk/portal';
import { faArrowsAltH, faICursor, faTasks } from '@fortawesome/free-solid-svg-icons';
import { RangeFilterComponent } from '../components/filters/range-filter/range-filter.component';
import { ListFilterComponent } from '../components/filters/list-filter/list-filter.component';
import { ValueListItem } from './value-list-item';
import { ValueListFilterComponent } from '../components/filters/value-list-filter/value-list-filter.component';
import { ComponentRef, InjectionToken } from '@angular/core';
import { FilterComponent } from '../components/filters/filter/filter.component';
import { endOfYear, startOfYear } from 'date-fns';
import { DateFilterComponent } from '../components/filters/date-filter/date-filter.component';
import { QuerySearchJoin } from './query-search-join';
import Fuse from 'fuse.js';
import { FiltersService } from '../services/filters.service';

export type Filters = {
  [key in FilterNames]?: FilterCategory;
};

export type RangeFilters = {
  [key in FilterNames]?: FilterRange;
};

export type DynamicFilters = {
  [key in FilterNames]?: string[];
};

export interface FilterComponentSpec<FilterType extends Filter> {
  filterComponent: FilterComponent;
  filter: FilterType;
}

export abstract class Filter {
  private _outlet: PortalOutlet;

  public ref: ComponentRef<FilterComponentSpec<Filter>>;

  public shouldBeVisible: boolean;

  /**
   * `true` for `!Is Specified` (is not null)
   * `false` for `!Not Specified` (is null)
   */
  public isSpecified?: boolean;

  constructor(
    protected readonly filtersService: FiltersService,
    public readonly dictionary: DictionaryItem,
    public readonly icon: IconDefinition,
    public readonly isSpecifiable: boolean
  ) {}

  protected createInternal(
    outlet: PortalOutlet,
    type: ComponentType<FilterComponentSpec<Filter>>
  ): FilterComponentSpec<Filter> {
    this._outlet = outlet;

    const portal = new ComponentPortal(type);
    this.ref = portal.attach(outlet);
    this.ref.instance.filter = this;

    return this.ref.instance;
  }

  abstract createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Filter>;
  abstract update(): void;

  open(): void {
    this.ref?.instance.filterComponent.openPopup();
  }

  reset(): void {
    if (this.isSpecified !== undefined) {
      this.isSpecified = undefined;
      this.filtersService.markChanged();
    }
  }

  destroyComponentInstance(): void {
    this._outlet?.dispose();
    this.ref = undefined;
  }
}

export class RangeFilter extends Filter {
  constructor(
    filtersService: FiltersService,
    dictionary: DictionaryItem,
    public min?: number,
    public max?: number,
    public readonly measurement?: string,
    public readonly symbol?: string,
    public readonly measurementTransform?: (num: number) => string
  ) {
    super(filtersService, dictionary, faArrowsAltH, false);
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<RangeFilter> {
    return this.createInternal(outlet, RangeFilterComponent);
  }

  update(): void {
    this.shouldBeVisible = typeof this.min === 'number' || typeof this.max === 'number';
  }

  reset(): void {
    super.reset();

    if (this.min !== undefined || this.max !== undefined) {
      this.min = undefined;
      this.max = undefined;
      this.filtersService.markChanged();
    }
  }
}

export class ListFilter extends Filter {
  constructor(
    filtersService: FiltersService,
    dictionary: DictionaryItem,
    public readonly list: string[] = []
  ) {
    super(filtersService, dictionary, faICursor, true);
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Filter> {
    return this.createInternal(outlet, ListFilterComponent);
  }

  update(): void {
    this.shouldBeVisible = this.list.length > 0 || this.isSpecified !== undefined;
  }

  reset(): void {
    super.reset();

    if (this.list.length > 0) {
      this.list.splice(0);
      this.filtersService.markChanged();
    }
  }
}

export class ValueListFilter extends Filter {
  private readonly _fuseIndex: any;

  public readonly fuse: Fuse<ValueListItem, Fuse.IFuseOptions<ValueListItem>>;

  public filteredList: ValueListItem[];
  public spektrumFilteredList: ValueListItem[];

  constructor(
    filtersService: FiltersService,
    dictionary: DictionaryItem,
    public readonly list: ValueListItem[]
  ) {
    super(filtersService, dictionary, faTasks, true);

    this._fuseIndex = Fuse.createIndex(['name'], list);

    this.fuse = new Fuse(
      list,
      {
        tokenize: true,
        threshold: 0.2,
        keys: ['name'],
      },
      this._fuseIndex
    );
  }

  public performFilterSearch(query: string): void {
    if (!!query) {
      this.filteredList = this.fuse.search(query).map((x) => x.item);
    } else {
      this.filteredList = this.list;
    }
  }

  public performSpektrumSearch(query: string): void {
    if (!!query) {
      this.spektrumFilteredList = this.fuse.search(query).map((x) => x.item);
    } else {
      this.spektrumFilteredList = undefined;
    }
  }

  public trackBy(_index: number, item: ValueListItem): string {
    return item.name;
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Filter> {
    return this.createInternal(outlet, ValueListFilterComponent);
  }

  update(): void {
    this.shouldBeVisible = this.list.some((x) => x.selected) || this.isSpecified !== undefined;
  }

  reset(): void {
    super.reset();

    const selected = this.list.filter((x) => x.selected);

    if (selected.length > 0) {
      for (const item of selected) {
        item.selected = false;
      }

      this.filtersService.markChanged();
    }
  }
}

export class DateFilter extends Filter {
  public dictionary: DictionaryItem;
  public from: Date = startOfYear(new Date());
  public to: Date = endOfYear(new Date());
  public dateRange: string;

  constructor(filtersService: FiltersService) {
    super(
      filtersService,

      {
        data_field: FilterNames.call_recording_date,
      } as DictionaryItem,
      undefined,
      false
    );

    this.shouldBeVisible = true;
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Filter> {
    return super.createInternal(outlet, DateFilterComponent);
  }

  update(): void {}

  reset(): void {
    if (this.dateRange) {
      this.dateRange = undefined;
      this.filtersService.markChanged();
    }
  }
}

export class TranscriptFilter extends Filter {
  public agentQueries: string[] = [];
  public callerQueries: string[] = [];

  public querySearchJoin: QuerySearchJoin = QuerySearchJoin.and;

  constructor(filtersService: FiltersService) {
    super(
      filtersService,
      {
        data_field: FilterNames.transcript_queries_not_real_item,
        data_field_alias: 'Transcript Queries',
      } as DictionaryItem,
      undefined,
      false
    );

    this.shouldBeVisible = true;
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Filter> {
    return super.createInternal(outlet, DateFilterComponent);
  }

  update(): void {}

  reset(): void {
    if (
      this.agentQueries.length > 0 ||
      this.callerQueries.length > 0 ||
      this.querySearchJoin !== QuerySearchJoin.and
    ) {
      this.agentQueries.splice(0);
      this.callerQueries.splice(0);
      this.querySearchJoin = QuerySearchJoin.and;
      this.filtersService.markChanged();
    }
  }
}

export class RccFilter extends ValueListFilter {
  public rccRequired = false;
  public rccPresent = false;
  public rccHit: boolean | undefined;

  constructor(filtersService: FiltersService, dictionary: DictionaryItem, list: ValueListItem[]) {
    super(filtersService, dictionary, list);
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Filter> {
    return this.createInternal(outlet, ValueListFilterComponent);
  }

  update(): void {
    this.shouldBeVisible =
      this.list.some((x) => x.selected) ||
      this.isSpecified !== undefined ||
      !!this.rccHit ||
      !!this.rccPresent ||
      !!this.rccRequired;
  }

  reset(): void {
    super.reset();

    if (this.rccRequired !== false || this.rccPresent !== false || this.rccHit !== undefined) {
      this.rccRequired = false;
      this.rccPresent = false;
      this.rccHit = undefined;
      this.filtersService.markChanged();
    }
  }
}
