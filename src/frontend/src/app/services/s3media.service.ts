import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Transcript, InteractionTranscript } from '../models/transcript';
import { Loadable } from '../models/loading';
import { catchError, map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { AppConfigService } from './app-config.service';

@Injectable({
  providedIn: 'root',
})
export class S3mediaService {
  constructor(private config: AppConfigService, private http: HttpClient) {}

  public getTranscript(url: string): Observable<Loadable<InteractionTranscript>> {
    // return this.http
    //   .get<InteractionTranscript>('http://localhost:5000/transcript?call_recording_id=' + url)
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));
    // return this.http
    //   .get<InteractionTranscript>('http://localhost:8080/transcript', {
    //     params: { call_recording_id: url, key: '0b9bb5fc-97d8-4b09-84ac-1a4b82db1af3' },
    //   })
    //   .pipe(map((transcript) => ({ loading: false, data: transcript })));

    return this.http
      .get<InteractionTranscript>(this.config.config.api_endpoint + 'api/media/transcript', {
        params: { call_recording_id: url },
      })
      .pipe(map((transcript) => ({ loading: false, data: transcript })));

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
    return of({ url: 'http://localhost:8080/source-audio.mp3' });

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
