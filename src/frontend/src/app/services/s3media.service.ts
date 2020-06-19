import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  InteractionTranscript,
  Paragraph,
  TranscriptTurn,
  TranscriptWord,
} from '../models/transcript';

import { map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { AppConfigService } from './app-config.service';

@Injectable({
  providedIn: 'root',
})
export class S3mediaService {
  constructor(private config: AppConfigService, private http: HttpClient) {}

  public getTranscript(
    url: string
  ): Observable<{ paragraphs: Paragraph[]; transcript: InteractionTranscript }> {
    const httpCall = this.http.get<InteractionTranscript>('http://localhost:8080/transcript.json');

    return httpCall.pipe(
      map((x) => {
        const words = x.transcript.words;
        const paragraphs: Paragraph[] = [];

        let currentParagraph: Paragraph;

        for (let i = 0; i < words.length; i++) {
          const word = words[i];

          if (word.m === 'turn') {
            currentParagraph = {
              turn: word.w as TranscriptTurn,
              start: word.s / 1000,
              end: word.e / 1000,
              words: [],
            };

            paragraphs.push(currentParagraph);
          } else {
            const nextWord: TranscriptWord = {
              index: word.p,
              type: word.m === 'punc' ? 'punctuation' : 'word',
              start: word.s / 1000,
              end: word.e / 1000,
              word: word.w,
            };

            if (i + 1 < words.length && words[i + 1].m === 'punc') {
              nextWord.word += words[i + 1].w;

              i += 1;
            }

            currentParagraph.words.push(nextWord);
          }
        }

        return { paragraphs, transcript: x };
      })
    );

    // return this.http
    //   .get<InteractionTranscript>('http://localhost:5000/transcript?call_recording_id=' + url)
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));
    // return this.http
    //   .get<InteractionTranscript>('http://localhost:8080/transcript', {
    //     params: { call_recording_id: url, key: '0b9bb5fc-97d8-4b09-84ac-1a4b82db1af3' },
    //   })
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));

    // return this.http
    //   .get<InteractionTranscript>(this.config.config.api_endpoint + 'api/media/transcript', {
    //     params: { call_recording_id: url },
    //   })
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));

    // return this.http
    //   .get<InteractionTranscript>(
    //     'http://renaissance-test-2020-content-853602775.us-west-2.elb.amazonaws.com:8080/transcript',
    //     { params: { call_recording_id: url, key: '0b9bb5fc-97d8-4b09-84ac-1a4b82db1af3' } }
    //   )
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));

    // return this.http
    //   .get<InteractionTranscript>("http://localhost:8080/livetest.json")
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));
  }

  // public getMedia<T>(mediaId: string) {
  //   return this.http.get<T>('s3_media', { params: { file } });
  // }

  public getMediaUrl(callRecordingId: string): Observable<{ url: string }> {
    return of({ url: 'http://localhost:8080/01071caa-698d-4aea-bc1c-dc5e1a1ef3ad.mka' });

    // return of({
    //   url: this.config.config.api_endpoint + 'api/media/audio-stream?call_recording_id=' + callRecordingId,
    // });

    // if (file === '20200319-1338_ext2221503032_03_19_2020_13_38_04_07429_NTGDPQAM2VO04') {
    //   return 'http://localhost:8081/fridaydemofixed.opus';
    // }

    // return (
    //   'http://localhost:8080/audio?call_recording_id=' +
    //   file +
    //   '&key=0b9bb5fc-97d8-4b09-84ac-1a4b82db1af3'
    // );

    // return this.http.get<{ url: string }>(
    //   this.config.config.api_endpoint + 'api/media/audio?call_recording_id=' + callRecordingId
    // );

    // return "http://localhost:8080/livetest.mp3";

    // return (
    //   'http://renaissance-test-2020-content-853602775.us-west-2.elb.amazonaws.com:8080/audio?call_recording_id=' +
    //   file +
    //   '&key=0b9bb5fc-97d8-4b09-84ac-1a4b82db1af3'
    // );
    // return 'http://localhost:5000/audio?call_recording_id=' + file;
    // return this.baseUrl + 's3_media?file=' + file;
  }
}
