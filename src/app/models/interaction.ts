export type BooleanString = '0' | '1';
import { FilterNames } from '../services/interaction-filter-system.service';

export interface Motive {
  motive_a: string;
  motive_b: string;
  motive_sentence: string;
}

export interface Rcc {
  // rcc_hit: BooleanString;
  // rcc_miss: BooleanString;
  // rcc_name: string;
  rcc_item: string;
  // rcc_present: BooleanString;
  rcc_used: BooleanString;
  rcc_required: BooleanString;
  // speaker_turn: string;
  rcc_sentence: string;
}

export interface Sentiment {
  s_no: string;
  s_vl: string;
}

export interface Amount {
  amount_item: string;
  amount_group: string;
  amount_value: string;
  amount_sentence: string;
}

export interface Offer {
  offer_speed: string;
  offer_sentence: string;
}


export interface Profanity {
  Profanity: string;
  profanity_sentence: string;
}


export interface Extract_Entity {
  extract_class: string;
  extract_sentence: string;
}


export interface Escalation {
  Escalation: string;
  escalation_sentence: string;
}


export interface Call_Procedure {
  offer_speed: string;
  offer_sentence: string;
}

export interface Wrapup_Data {
  Order: number,
  Answer: string,
  QueueId: string,
  ClientId: string,
  Question: string,
  SurveyType: string,
  QuestionDisplayName: string
}

export interface Rating {
  rating: number,
  feedback: string,
  recommendation: string
}

export interface Ple_Rating {
  rating: number;
  feedback: Record<string, string[]>;
  recommendations: string[];
}

export interface Fle_Data {
  [key: string]: Rating;
}

export interface CallOrder {
  line_item: {
    slusoc: string;
    product: string;
    description: string;
    slact: string;
    class_of_service: string;
    order_creation_date_time_cst: string;
    dis_fid: string;
  }[];
  order_ban: string;
  order_type: string;
  order_slact: string;
  order_number: string;
  order_record_type: string;
  order_agent_userid: string;
  order_customer_code: string;
  order_main_telephone_number: string;
}

export type KnownChartDataType = {
  readonly [key in Exclude<
    Exclude<
      Exclude<
        Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<Exclude<FilterNames, 'motive'>, 'rcc'>, 'sentiment'>, 'amount'>, 'profanity'>, 'extract_entity'>, 'escalation'>, 'call_procedure'>,
        'offers'>,'wrapup_data'>,'auto_fle'>,'auto_ple'>,'simulation_data'
      >,
      'call_order'
    >,
    'sentiment_per_min'
  >]?: string;
};

export interface Compliance {
  timestamp: string;
  reason: string;
  model_name: string;
  image_file: string;
  objects:{
    object: string;
    conf: number;
    xmin: number;
    ymin: number;
    xmax: number;
    ymax: number;
  }[];
}

export interface TransferDetail {
  call_recording_id: string;
  metadata_conversation_uuid: string;
  data_transfer_mode: string;
  data_transfer_type: string;
  transfer_initiated: boolean;
}

export interface KnownChartData extends KnownChartDataType {
  readonly sentiment_per_min: number;
  readonly motive?: Motive[];
  readonly rcc?: Rcc[];
  readonly sentiment?: Sentiment[];
  readonly amount?: Amount[];
  readonly offers?: Offer[];
  readonly call_order?: CallOrder[];
  readonly profanity?: Profanity[];
  readonly extract_entity?: Extract_Entity[];
  readonly escalation?: Escalation[];
  readonly call_procedure?: Call_Procedure[];
  readonly wrapup_data?: Wrapup_Data[];
  readonly auto_fle?: Rating;
  readonly auto_ple?: { ple: Ple_Rating };
  readonly qa_overall_score?: number;
  readonly qa_max_score?: number;
  readonly simulation_data?: Wrapup_Data[];
  readonly transferDetails?: TransferDetail[];
}
