import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  InteractionTranscript
} from '../models/transcript';

// import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface MediaUrls {
  audioUrl: string[];
  videoUrl: string[];
  transcriptUrl: string;
  datUrl: string;
}

@Injectable({
  providedIn: 'root',
})
export class S3mediaService {
  constructor(private http: HttpClient) {}

  public getMediaUrls(callRecordingId: string): Observable<MediaUrls> {
    // console.log("getMediaUrls");
    return this.http.get<MediaUrls>('media/urls', {
      params: { callRecordingId },
    });
    //  console.log("getMediaUrls_Observable", httpCall);
    // const temp = httpCall.pipe(tap((u)=>{console.log("getMediaUrls_Observable_contents", u) }))
    // return httpCall;
  }

  public getTranscript( url: string ): Observable<InteractionTranscript> {
    //  console.log("transcript url", url)

    return this.http.get<InteractionTranscript>(url);
    // console.log("getTranscript_Observable", httpCall)
    // httpCall.pipe(tap((t)=>{console.log("t:",t.turns_array)}))
    // console.log("returning T")
    // return httpCall;
    // return httpCall.pipe(
    //   map((x) => {
    //     console.log("getTranscript_transcript:", x)
    //     return x
    //   })
    // )
    // return httpCall.pipe(
    //   map((x) => {
    //     const words = x.transcript.words;
    //     const paragraphs: Paragraph[] = [];

    //     let currentParagraph: Paragraph;

    //     for (let i = 0; i < words.length; i++) {
    //       const word = words[i];

    //       if (word.m === 'turn') {
    //         currentParagraph = {
    //           turn: word.w as TranscriptTurn,
    //           start: word.s / 1000,
    //           end: word.e / 1000,
    //           words: [],
    //         };

    //         paragraphs.push(currentParagraph);
    //       } else {
    //         const nextWord: TranscriptWord = {
    //           index: word.p,
    //           type: word.m === 'punc' ? 'punctuation' : 'word',
    //           start: word.s / 1000,
    //           end: word.e / 1000,
    //           word: word.w,
    //         };

    //         if (i + 1 < words.length && words[i + 1].m === 'punc') {
    //           nextWord.word += words[i + 1].w;

    //           i += 1;
    //         }

    //         currentParagraph.words.push(nextWord);
    //       }
    //     }

    //     return { paragraphs, transcript: x };
    //   })
    // );
  }
}
