import { TranscriptSearchType } from './transcript-search-types';

export class SearchFilter {
  constructor(public key: string, public name: string, public selected = false) {}
}

export class TranscriptSearchFilter extends SearchFilter {
  constructor(query: string, public transcriptSearchType: TranscriptSearchType) {
    super(query, query, true);
  }
}

export function stripTranscriptText(text: string): string {
  return text
    .replace(/[^\w\d "]/g, ' ')
    .replace('  ', ' ')
    .trim();
}
