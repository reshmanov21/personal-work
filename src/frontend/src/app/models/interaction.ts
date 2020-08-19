export interface InteractionBase {
  row_id: number;
  interaction_type: 'Voice' | 'Chat';
  call_direction: 'inbound' | 'outbound';
  call_recording_id: string;
  external_id?: string;
  call_recording_timestamp?: string;
  call_agent_id?: string;
  agent_name?: string;
  call_queue?: string;
  business_line?: string;
  call_ani?: string;
  call_recording_duration_secs?: number;
  call_releasing_party?: string;
  call_metadata_prefix?: string;
  rcc_required_count?: null;
  rcc_present_count?: null;
  rcc_hit_count?: null;
  rcc_miss_count?: null;
  call_xucid?: string;
  customer_number?: string;
  call_dnis?: string;
  sentiment_per_min?: number;
}

export interface InteractionUnformatted extends InteractionBase {
  sentiment?: { s_no: string; s_vl: string }[];
  motive?: { motive_a: string; motive_b: string; motive_sentence: string }[];
  rcc?: {
    rcc_hit: string;
    rcc_miss: string;
    rcc_name: string;
    rcc_present: string;
    rcc_required: string;
    speaker_turn: string;
  }[];
  offers?: { offer_speed: string; offer_sentence: string }[];
  call_order?: {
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
    order_customer_code: null;
    order_main_telephone_number: null;
    order_creation_date_time_cst: string;
  }[];
  amount?: {
    amount_item: string;
    amount_group: string;
    amount_value: string;
    amount_sentence: string;
  }[];
}

export interface MotiveFormatted {
  motive_a: string;
  motive_b: string;
  motive_sentence: number;
}

export interface OfferFormatted {
  offer_speed: string;
  offer_sentence: number;
}

export interface RccFormatted {
  rcc_hit: boolean;
  rcc_miss: boolean;
  rcc_name: string;
  rcc_present: boolean;
  rcc_required: boolean;
  speaker_turn: number;
}

export interface InteractionFormatted extends InteractionBase {
  sentiment: number[][];
  motive: MotiveFormatted[];
  rcc: RccFormatted[];
  offers: OfferFormatted[];
  call_order: {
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
    order_creation_date_time_cst: string;
  }[];
  amount: {
    amount_item: string;
    amount_group: string;
    amount_value: string;
    amount_sentence: number;
  }[];
}

export function formatInteraction(interaction: InteractionUnformatted): InteractionFormatted {
  const formatted: InteractionFormatted = interaction as any;

  formatted.sentiment = interaction.sentiment
    ?.map((x) => [+x.s_no, +x.s_vl])
    .sort((a, b) => a[0] - b[0]);

  if (!formatted.motive) {
    formatted.motive = [];
  }

  formatted.motive.forEach((motive) => {
    motive.motive_sentence = +motive.motive_sentence;
  });

  formatted.motive = formatted.motive.sort((a, b) => a.motive_sentence - b.motive_sentence);

  if (!formatted.rcc) {
    formatted.rcc = [];
  }

  formatted.rcc.forEach((rcc) => {
    rcc.rcc_hit = (rcc.rcc_hit as any) === '1';
    rcc.rcc_miss = (rcc.rcc_miss as any) === '1';
    rcc.rcc_present = (rcc.rcc_present as any) === '1';
    rcc.rcc_required = (rcc.rcc_required as any) === '1';
    rcc.speaker_turn = +rcc.speaker_turn;
  });

  formatted.rcc = formatted.rcc.sort((a, b) => a.speaker_turn - b.speaker_turn);

  if (!formatted.offers) {
    formatted.offers = [];
  }

  formatted.offers.forEach((offer) => {
    offer.offer_sentence = +offer.offer_sentence;
  });

  formatted.offers = formatted.offers.sort((a, b) => a.offer_sentence - b.offer_sentence);

  if (!formatted.amount) {
    formatted.amount = [];
  }

  formatted.amount.forEach((amount) => {
    amount.amount_sentence = +amount.amount_sentence;
  });

  formatted.amount = formatted.amount.sort((a, b) => a.amount_sentence - b.amount_sentence);

  if (!formatted.call_order) {
    formatted.call_order = [];
  }

  return formatted;
}
