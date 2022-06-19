export interface CodeframeUpdate {
  calls_processed: string;
  total_calls: string;
  percentage_complete: string;
  status: 'no processing' | 'processing' | 'complete' | 'cancelled';
  unmatched: Unmatched[];
  stats: Stats;
  matched_link: string;
  unmatched_link: string;
  matched: Matched[];
}

export interface Matched {
  Stats_date: string;
  Stats_codeframe_filename: string;
  feature_id: string;
  feature_sentence_number: number;
  rule_number: number;
  tag_tier1: string;
  tag_tier2: string;
  tag_tier3: string;
  tag_payload1: string;
  tag_payload2: string;
  tag_call_queue: string;
  feature_sentence: string;
  rule_matched: string;
}

export interface Unmatched {
  Stats_date: string;
  Stats_codeframe_filename: string;
  feature_id: string;
  feature_sentence_number: number;
  feature_sentence: string;
}

export interface Stats {
  codeframe_provider_name: string;
  Stats_date: string;
  Stats_codeframe_filename: string;
  Stats_total_records: number;
  Stats_total_rules: number;
  Stats_records_with_matched_category: number;
  Stats_records_with_unmatched_category: number;
  Stats_records_with_matched_category_percent: number;
}
