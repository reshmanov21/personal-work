import { SearchFilter } from './search-filter';
import { FilterNames } from '../services/data-dictionary.service';

export type FilterCategory = {
  [key in FilterNames]?: SearchFilter;
};
