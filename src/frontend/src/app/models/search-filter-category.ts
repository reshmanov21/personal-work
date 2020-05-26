import { SearchFilter } from './search-filter';

export class SearchFilterCategory {
  public get selected(): number {
    return this.filters.filter(x => x.selected).length;
  }

  constructor(public key: string, public filters: SearchFilter[]) {}
}
