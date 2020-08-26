import { SearchFilter } from './search-filter';
import { FilterNames } from '../services/data-dictionary.service';

export type FilterSpecificity = {
  [key in FilterNames]?: boolean | undefined;
};
