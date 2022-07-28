export interface InteractionTranscript {
  metadata?: Metadata;
  metrics?: unknown;
  turns_array?: (Turn)[] | null;
}
export interface Metadata {
  duration: number;
  interaction_id?: string;
  channels?: number;
  account?: Account;
  media?: Media;
  [meta: string]: unknown;
}
export interface Account {
  account_name: string;
  account_id: number;
}
export interface Media {
  media_type: string;
  external_id: string;
}
export interface Turn {
  turn_index: number;
  turn_text: string;
  source: string;
  timestamp?: string;
  start_time?: number;
  end_time?: number;
  words_array?: (Word)[] | null;
}
export interface Word {
  word_index: number;
  confidence: number;
  start_time: number;
  end_time: number;
  word_text: string;
}







// export interface InteractionTranscript {
//   formatVersion: string;
//   mediaId: string;
//   accountId: string;
//   interactionType: string;
//   accountName: string;
//   status: string;
//   dateCreated: string;
//   dateFinished: string;
//   metadata: Metadata;
//   mediaContentType: string;
//   length: number;
//   transcript: Transcript;
//   streams: Stream[];
// }

// export interface Stream {
//   streamName: string;
//   streamLocation: string;
// }

// export interface Transcript {
//   confidence: number;
//   words: Word[];
//   alternateFormats: AlternateFormat[];
// }

// export interface AlternateFormat {
//   format: string;
//   contentType: string;
//   contentEncoding: string;
//   charset: string;
//   data: string;
// }

// export interface Word {
//   p: number;
//   c: number;
//   s: number;
//   e: number;
//   m?: string;
//   w: string;
// }

// export interface Metadata {
//   externalId: string;
//   extended: Extended;
// }

// export interface Extended {
//   Sender: string;
// }

// export type TranscriptTurn = 'Agent' | 'Caller';
// export type WordType = 'word' | 'punctuation';

// export interface Paragraph {
//   turn: TranscriptTurn;
//   start: number;
//   end: number;
//   words: TranscriptWord[];
// }

// export interface TranscriptWord {
//   index: number;
//   type: WordType;
//   start: number;
//   end: number;
//   word: string;
// }

// export interface ChatParagraph {
//   sentence_timestamp: string;
//   speaker: TranscriptTurn;
//   speaker_turn: string;
//   speaker_text: string;
// }
