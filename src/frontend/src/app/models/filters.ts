import { FilterCategory } from './filter-category';
import { FilterNames } from '../services/data-dictionary.service';
import { FilterRange } from './filter-range';

export type Filters = {
  [key in FilterNames]?: FilterCategory;
};

export type RangeFilters = {
  [key in FilterNames]?: FilterRange;
};

export type DynamicFilters = {
  [key in FilterNames]?: string[];
};
