export type TranscriptSearchType = 'customer' | 'agent' | 'either';

export const TranscriptSearchTypeAlias: { [key in TranscriptSearchType]: string } = {
  customer: 'Customer',
  agent: 'Agent',
  either: 'Either',
};
