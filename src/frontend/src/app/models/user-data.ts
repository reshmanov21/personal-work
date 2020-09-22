import { SortDirection } from '@angular/material/sort';
import { FilterNames } from '../services/data-dictionary.service';
import { Panel } from './workspace';

export interface UserData {
  interactionColumns?: FilterNames[];
  sort?: SortDirection;
  sortOn?: FilterNames;
  workspace?: Panel[];
}
