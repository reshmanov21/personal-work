import { FilterCategory } from './filter-category';

export interface Filters {
  [category: string]: FilterCategory;

  agent_name?: FilterCategory;
  business_line?: FilterCategory;
  call_day_of_week?: FilterCategory;
  call_group?: FilterCategory;
  call_market?: FilterCategory;
  call_motive_a?: FilterCategory;
  call_motive_b?: FilterCategory;
  call_queue?: FilterCategory;
  call_site?: FilterCategory;
  call_supervisor?: FilterCategory;
  customer_region?: FilterCategory;
  customer_state?: FilterCategory;
  rcc_name?: FilterCategory;
  call_direction?: FilterCategory;
  from_queue?: FilterCategory;
  to_queue?: FilterCategory;
  interaction_type?: FilterCategory;
  date_range?: FilterCategory;
}
