import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface FeedbackResponse {
  Feedback_Api: 'Success';
}

@Injectable({
  providedIn: 'root',
})
export class FeedbackService {
  constructor(private http: HttpClient, private route: ActivatedRoute) {}

  public submitFeedback(userFeedback: string): Observable<boolean> {
    return this.http
      .post<FeedbackResponse>('fn_put_session_feedback', {
        userFeedback,
        applicationContext: location.pathname,
        applicationData: {
          href: location.href,
        },
      })
      .pipe(map((x) => x?.Feedback_Api === 'Success'));
  }
}
