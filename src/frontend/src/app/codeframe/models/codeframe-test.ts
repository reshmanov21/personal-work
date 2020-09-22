export interface CodeframeTest {
  Rule: string;
  Speaker: string;
  Range: string;
  PC_Rule: string;
  PC_Speaker: string;
  PC_Range: string;
  G_Rule: string;
  G_Speaker: string;
  Tier1: string;
  Tier2: string;
  Tier3: string;
  Pay1: string;
  Pay2: string;
  valid_from: string;
  valid_to: string;
  test_set: string;
  execute_all: 'true' | 'false';
}
