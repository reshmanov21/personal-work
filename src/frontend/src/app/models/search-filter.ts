import { SearchPersonType } from '../services/filter-update.type';

export class SearchFilter {
  constructor(public key: string, public name: string, public selected = false) {}
}

export class TranscriptSearchFilter extends SearchFilter {
  constructor(query: string, public searchPersonType: SearchPersonType) {
    super(query, query, true);
  }
}
