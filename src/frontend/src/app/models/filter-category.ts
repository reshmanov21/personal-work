import { ValueListItem } from './value-list-item';
import { FilterNames } from '../services/data-dictionary.service';

export type FilterCategory = {
  [key in FilterNames]?: ValueListItem;
};
