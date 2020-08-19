import { FilterCategory } from './filter-category';
import { FilterNames } from '../services/data-dictionary.service';

export type Filters = {
  [key in FilterNames]?: FilterCategory;
};
