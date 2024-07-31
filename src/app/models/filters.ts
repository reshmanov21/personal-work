import { ComponentPortal, ComponentType, PortalOutlet } from '@angular/cdk/portal';
import { faArrowsAltH, faICursor, faTasks, faToggleOn } from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

import { databaseTimestamp } from '../models/utils';
import { DictionaryItem } from './filters-system';
import { FilterRange } from './filter-range';
import { RangeFilterComponent } from '../components/filters/range-filter/range-filter.component';
import { ListFilterComponent } from '../components/filters/list-filter/list-filter.component';
import { ValueListItem } from './value-list-item';
import { ValueListFilterComponent } from '../components/filters/value-list-filter/value-list-filter.component';
import { ComponentRef } from '@angular/core';
import { FilterComponent } from '../components/filters/filter/filter.component';
import { DateFilterComponent } from '../components/filters/date-filter/date-filter.component';
import { BinarySwitchFilterComponent } from '../components/filters/binary-switch-filter/binary-switch-filter.component';
import { TranscriptQueriesFilterComponent } from '../components/filters/transcript-queries-filter/transcript-queries-filter.component';
import { QuerySearchJoin } from './query-search-join';

import Fuse from 'fuse.js';

export interface FilterNameValue<Names extends string = string> {
  filter_name: Names;
  filter_value: string | null;
}

export type RangeFilters<Names extends string> = {
  [key in Names]?: FilterRange;
};

export type DynamicFilters<Names extends string> = {
  [key in Names]?: string[];
};

export interface FilterComponentSpec<
  Names extends string = string,
  FilterType extends Filter<Names> = Filter<Names>
> {
  filterComponent: FilterComponent;
  filter: FilterType;
}

export abstract class Filter<Names extends string = string> {
  public ref: ComponentRef<FilterComponentSpec<Names>>;

  /** Only really used for permanent items on initial insert */
  public sortOrder = 0;
  public shouldBeVisible: boolean;
  public badge: string;

  /**
   * `true` for `!Is Specified` (is not null)
   * `false` for `!Not Specified` (is null)
   */
  public isSpecified?: boolean;

  constructor(
    protected readonly markChanged: () => void,
    public readonly dictionary: DictionaryItem<Names>,
    public readonly icon: {
      definition: IconDefinition;
      iconColour: string;
      backgroundColour: string;
      borderColour: string;
    },
    public readonly isSpecifiable: boolean
  ) {}

  protected createInternal(
    outlet: PortalOutlet,
    type: ComponentType<FilterComponentSpec<Names>>
  ): FilterComponentSpec<Names> | null {
    if (this.dictionary.hidden) {
      return null;
    }

    const portal = new ComponentPortal(type);
    this.ref = portal.attach(outlet);
    this.ref.instance.filter = this;

    return this.ref.instance;
  }

  abstract createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null;
  abstract update(): void;

  abstract matchesFilterName(name: string): boolean;

  getFilterValues(): FilterNameValue<Names>[] {
    return this.isSpecifiable && this.isSpecified !== undefined
      ? [
          {
            filter_name: this.dictionary.list_filter_name || this.dictionary.data_field,
            filter_value: this.isSpecified ? '!Is Specified' : '!Not Specified',
          },
        ]
      : [];
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    if (filter.filter_value==null) {
      return true;
    }

    if (this.isSpecifiable) {
      if (filter.filter_value === '!Not Specified') {
        this.isSpecified = false;
        return true;
      }

      if (filter.filter_value === '!Is Specified') {
        this.isSpecified = true;
        return true;
      }
    }
  }

  open(): void {
    this.ref?.instance.filterComponent.openPopup();
  }

  reset(): void {
    if (this.isSpecified !== undefined) {
      this.isSpecified = undefined;
      this.markChanged();
    }
  }

  destroyComponentInstance(): void {
    this.ref?.destroy();
    this.ref = undefined;
  }
}

export class RangeFilter<Names extends string = string> extends Filter<Names> {
  constructor(
    markChanged: () => void,
    dictionary: DictionaryItem<Names>,
    public min?: number|string,
    public max?: number|string,
    public readonly measurement?: string,
    public readonly symbol?: string,
    public readonly measurementTransform?: (num: number|string) => string
  ) {
    super(
      markChanged,
      dictionary,
      {
        definition: faArrowsAltH,
        iconColour: 'text-green-700',
        borderColour: 'border-green-700',
        backgroundColour: 'bg-green-100',
      },
      false
    );
  }

  matchesFilterName(name: string): boolean {
    return this.dictionary.min_range_filter === name || this.dictionary.max_range_filter === name;
  }

  getFilterValues(): FilterNameValue<Names>[] {
    const values = super.getFilterValues();

    if (this.min) {
      values.push({
        filter_name: this.dictionary.min_range_filter,
        filter_value: this.min.toString(),
      });
    }

    if (this.max) {
      values.push({
        filter_name: this.dictionary.max_range_filter,
        filter_value: this.max.toString(),
      });
    }

    return values;
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    const timeFilterValues = [
      'metrics_hold_time_from', 'metrics_hold_time_to', 
      'metrics_mute_time_from', 'metrics_mute_time_to', 
      'metrics_talk_time_from', 'metrics_talk_time_to',
      'metrics_handling_time_from', 'metrics_handling_time_to',
      'metrics_queue_wait_time_from', 'metrics_queue_wait_time_to',
      'metrics_call_wrapup_time_from', 'metrics_call_wrapup_time_to'
    ]
    if (filter.filter_value != null && timeFilterValues.includes(filter.filter_name)) {
      filter.filter_value = (parseFloat(filter.filter_value) / 1000 ).toString();
    }
    if (super.setFilterValue(filter)) {
      return true;
    }

    if (filter.filter_name === this.dictionary.min_range_filter) {
      this.min = filter.filter_value;
      return true;
    }

    if (filter.filter_name === this.dictionary.max_range_filter) {
      this.max = filter.filter_value;
      return true;
    }
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null {
    return super.createInternal(outlet, RangeFilterComponent);
  }

  update(): void {
    this.shouldBeVisible = typeof this.min === 'number' || typeof this.max === 'number';
  }

  reset(): void {
    super.reset();

    if (this.min !== undefined || this.max !== undefined) {
      this.min = undefined;
      this.max = undefined;
      this.markChanged();
    }
  }
}

export class ListFilter<Names extends string = string> extends Filter<Names> {
  constructor(
    markChanged: () => void,
    dictionary: DictionaryItem<Names>,
    public readonly list: string[] = []
  ) {
    super(
      markChanged,
      dictionary,
      {
        definition: faICursor,
        iconColour: 'text-indigo-700',
        borderColour: 'border-indigo-700',
        backgroundColour: 'bg-indigo-100',
      },
      true
    );
  }

  matchesFilterName(name: string): boolean {
    return this.dictionary.list_filter_name === name;
  }

  getFilterValues(): FilterNameValue<Names>[] {
    return super.getFilterValues().concat(
      this.list.map((value) => ({
        filter_name: this.dictionary.list_filter_name,
        filter_value: value,
      }))
    );
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    if (super.setFilterValue(filter)) {
      return true;
    }

    this.list.push(filter.filter_value);
    return true;
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null {
    return super.createInternal(outlet, ListFilterComponent);
  }

  update(): void {
    this.shouldBeVisible = this.list.length > 0 || this.isSpecified !== undefined;
  }

  reset(): void {
    super.reset();

    if (this.list.length > 0) {
      this.list.splice(0);
      this.markChanged();
    }
  }
}

export class ValueListFilter<Names extends string = string> extends Filter<Names> {
  private readonly _fuseIndex: any;

  public readonly fuse: Fuse<ValueListItem, Fuse.IFuseOptions<ValueListItem>>;

  public filteredList: ValueListItem[];
  public spektrumFilteredList: ValueListItem[];

  constructor(
    markChanged: () => void,
    dictionary: DictionaryItem<Names>,
    public readonly list: ValueListItem[] | null
  ) {
    super(
      markChanged,
      dictionary,
      {
        definition: faTasks,
        iconColour: 'text-blue-700',
        borderColour: 'border-blue-700',
        backgroundColour: 'bg-blue-100',
      },
      true
    );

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

  matchesFilterName(name: string): boolean {
    return this.dictionary.list_filter_name === name;
  }

  getFilterValues(): FilterNameValue<Names>[] {
    return super.getFilterValues().concat(
      this.list
        .filter((x) => x.selected)
        .map(
          (value) =>
            ({
              filter_name: this.dictionary.list_filter_name,
              filter_value: value.name,
            } as FilterNameValue<Names>)
        )
    );
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    if (super.setFilterValue(filter)) {
      return true;
    }

    const valueListItem = this.list.find((x) => x.name === filter.filter_value);

    if (valueListItem) {
      valueListItem.selected = true;
      return true;
    }
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null {
    return super.createInternal(outlet, ValueListFilterComponent);
  }

  update(): void {
    const selected = this.list.filter((x) => x.selected).length;
    this.shouldBeVisible = selected > 0 || this.isSpecified !== undefined;
    this.badge = `<span class="${
      selected > 0 ? 'text-indigo-500 font-bold' : ''
    }">${selected}</span><span class="px-1 text-gray-500">of</span><span>${
      this.list.length
    }</span>`;
  }

  reset(): void {
    super.reset();

    const selected = this.list.filter((x) => x.selected);

    if (selected.length > 0) {
      for (const item of selected) {
        item.selected = false;
      }

      this.markChanged();
    }
  }
}

export class BinarySwitchFilter<Names extends string = string> extends Filter<Names> {
  constructor(markChanged: () => void, dictionary: DictionaryItem<Names>, public value = undefined) {
    super(
      markChanged,
      dictionary,
      {
        definition: faToggleOn,
        iconColour: 'text-orange-700',
        borderColour: 'border-orange-700',
        backgroundColour: 'bg-orange-100',
      },
      false
    );
  }

  matchesFilterName(name: string): boolean {
    return this.dictionary.binary_filter_name === name;
  }

  getFilterValues(): FilterNameValue<Names>[] {
    const values = super.getFilterValues();

    if (!(this.value == null)) {
      values.push({
        filter_name: this.dictionary.binary_filter_name,
        filter_value: this.value==true ? '1' : '0',
      });
    }

    return values;
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    if (super.setFilterValue(filter)) {
      return true;
    }

    this.value = filter.filter_value === '1' || filter.filter_value==='true' ? true 
    : filter.filter_value === '0' || filter.filter_value === 'false' ? false : undefined ;
    return true;
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null {
    return super.createInternal(outlet, BinarySwitchFilterComponent);
  }

  update(): void {
    this.shouldBeVisible = !(this.value==null);
  }

  reset(): void {
    super.reset();

    if (this.value) {
      this.value = false;
      this.markChanged();
    }
  }
}

export class DateFilter<Names extends string = string> extends Filter<Names> {
  public dictionary: DictionaryItem<Names>;
  public from: Date | null = new Date();
  public to: Date | null = new Date();
  public dateRange: string;

  constructor(
    markChanged: () => void,
    dictionary: DictionaryItem<Names>,
    public readonly incomingDateRange: string[] | null,
    public readonly supportsDateRange = true
  ) {
    super(markChanged, dictionary, undefined, false);

    this.sortOrder = -2;
    this.shouldBeVisible = true;
  }

  matchesFilterName(name: string): boolean {
    return (
      this.dictionary.min_range_filter === name ||
      this.dictionary.max_range_filter === name ||
      this.dictionary.list_filter_name === name
    );
  }

  getFilterValues(): FilterNameValue<Names>[] {
    const values = super.getFilterValues().concat(
      {
        filter_name: this.dictionary.min_range_filter,
        filter_value: !!this.from ? this.from.toLocaleDateString('en-US') : null,
      },
      {
        filter_name: this.dictionary.max_range_filter,
        filter_value: !!this.from ? this.to.toLocaleDateString('en-US') : null,
      }
    );

    if (this.supportsDateRange) {
      values.push({
        filter_name: this.dictionary.list_filter_name,
        filter_value: this.dateRange,
      });
    }

    return values;
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    if (super.setFilterValue(filter)) {
      return true;
    }

    if (filter.filter_name === 'date_from') {
      // this.from = new Date(filter.filter_value);
      let tempFromDate = new Date(filter.filter_value);
      this.from = new Date(tempFromDate.getUTCFullYear(), tempFromDate.getUTCMonth(), tempFromDate.getUTCDate());
      return true;
    }

    if (filter.filter_name === 'date_to') {
      let tempToDate = new Date(filter.filter_value);
      this.to = new Date(tempToDate.getUTCFullYear(), tempToDate.getUTCMonth(), tempToDate.getUTCDate());
      return true;
    }

    if (filter.filter_name === 'date_range') {
      this.dateRange = filter.filter_value;
      return true;
    }
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null {
    return super.createInternal(outlet, DateFilterComponent);
  }

  update(): void {}

  reset(): void {
    if (this.dateRange) {
      this.dateRange = undefined;
      this.markChanged();
    }
  }
}

export class TranscriptFilter<Names extends string = string> extends Filter<Names> {
  public agentQueries: string[] = [];
  public callerQueries: string[] = [];

  public querySearchJoin: QuerySearchJoin = QuerySearchJoin.and;

  constructor(markChanged: () => void) {
    super(
      markChanged,
      {
        data_field: 'fake_field_transcript_queries',
        data_field_alias: 'Transcript Queries',
      } as DictionaryItem<Names>,
      undefined,
      false
    );

    this.sortOrder = -1;
    this.shouldBeVisible = true;
  }

  matchesFilterName(name: string): boolean {
    return name === 'agent_tsvector' || name === 'caller_tsvector' || name === 'text_search_join';
  }

  getFilterValues(): FilterNameValue<Names>[] {
    const values = super.getFilterValues();

    values.push(
      ...this.agentQueries.map((x) => ({ filter_name: 'agent_tsvector' as any, filter_value: x })),
      ...this.callerQueries.map((x) => ({ filter_name: 'caller_tsvector' as any, filter_value: x }))
    );

    if (this.agentQueries.length > 0 && this.callerQueries.length > 0) {
      values.push({
        filter_name: 'text_search_join' as any,
        filter_value: this.querySearchJoin,
      });
    }

    return values;
  }

  setFilterValue(filter: FilterNameValue<Names>): boolean {
    if (super.setFilterValue(filter)) {
      return true;
    }

    if (filter.filter_name === 'agent_tsvector') {
      this.agentQueries.push(filter.filter_value);
      return true;
    }

    if (filter.filter_name === 'caller_tsvector') {
      this.callerQueries.push(filter.filter_value);
      return true;
    }

    if (filter.filter_name === 'text_search_join') {
      this.querySearchJoin = filter.filter_value as QuerySearchJoin;
      return true;
    }
  }

  createComponentInstance(outlet: PortalOutlet): FilterComponentSpec<Names> | null {
    return super.createInternal(outlet, TranscriptQueriesFilterComponent);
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
      this.markChanged();
    }
  }
}
