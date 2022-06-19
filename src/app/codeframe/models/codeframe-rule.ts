export type NumberString = '' | string;
export type BooleanString = '0' | '1';

export interface CodeframeRule {
  category_rule_num: NumberString;
  category_rule_enabled: BooleanString;
  category_rule_rule: string;
  category_rule_speaker: 'Caller' | 'Agent';
  category_rule_range: string;
  category_rule_precursor_rule: string;
  category_rule_precursor_speaker: string;
  category_rule_precursor_range: string;
  category_rule_precursor_expiry: NumberString;
  category_rule_global_rule: string;
  category_rule_global_speaker: string;
  category_rule_tier1: string;
  category_rule_tier2: string;
  category_rule_tier3: string;
  category_rule_payload1: string;
  category_rule_payload2: string;
  category_rule_sentence_match: BooleanString;
  valid_from: '';
  valid_to: '';
  category_rule_call_queue: string;
}
