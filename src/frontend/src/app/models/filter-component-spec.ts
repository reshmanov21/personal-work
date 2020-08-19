import { SearchFilter } from './search-filter';
import { FilterRange } from './filter-range';

export interface SearchFilterComponentSpec extends FilterComponentSpec<SearchFilter> {}

export interface ListFilterComponentSpec extends FilterComponentSpec<string> {}

export interface RangeFilterComponentSpec extends BaseFilterComponentSpec {
  measurement: string;
  symbol: string;
  range: FilterRange;

  measurementTransform: (num: number) => string;
}

export interface FilterComponentSpec<T> extends BaseFilterComponentSpec {
  filters: T[];
}

export interface BaseFilterComponentSpec {
  name: string;
  openPopup(): void;
  clearFilters(): void;
}
