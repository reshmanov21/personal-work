import { FilterNames } from '../services/interaction-filter-system.service';
import { ValueListItem } from './value-list-item';

export type FilterCategory = {
  [key in FilterNames]?: ValueListItem;
};
