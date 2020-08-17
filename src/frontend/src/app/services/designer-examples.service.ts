import { Injectable } from '@angular/core';
import { ChartExample } from '../models/chart';
import { FiltersService } from './filters.service';

@Injectable({
  providedIn: 'root',
})
export class DesignerExamplesService {
  constructor(filters: FiltersService) {}

  public getKpiChartDesignExample(): ChartExample {
    return;
  }

  public getKpiPreSetFiltersExample(): ChartExample {
    return {
      metadata: {
        type: 'kpi',
        'format.compare': 'absolute',
        'format.style': 'arrow',
        'format.comparison': 'gt',
        'absolute.comparison': '100',
      },
      overrides: {
        chart_config: [
          { config_item: 'bookmark', config_value: 'my team last month' },
          { config_item: 'chart_name', config_value: 'customer_kpi_sample' },
          { config_item: 'chart_type', config_value: 'type=kpi' },
          { config_item: 'chart_type', config_value: 'format.compare=absolute' },
          { config_item: 'chart_type', config_value: 'format.comparison=traffic' },
          { config_item: 'chart_type', config_value: 'absolute.upperbound=130' },
          { config_item: 'chart_type', config_value: 'absolute.lowerbound=110' },
          { config_item: 'chart_type', config_value: 'format.style=arrow' },
          { config_item: 'sort_order', config_value: 'value desc' },
          { config_item: 'clear_filter', config_value: '*' },
          { config_item: 'function_list', config_value: 'count(call_agent_id) as value' },
          { config_item: 'attribute_list', config_value: 'call_agent_id' },
          {
            config_item: 'attribute_list',
            config_value: `call_agent_first_name||' '||call_agent_last_name as id`,
          },
          { config_item: 'dimension_list', config_value: 'id' },
          { config_item: 'substitute_filter', config_value: null },
        ],
        user_filters: [],
      },
    };
  }
}
