import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SessionService } from './services/session.service';
import { switchMap, map } from 'rxjs/operators';
import { AppConfigService } from './services/app-config.service';

export const X_IGNORE_SESSION_HEADER = 'X_IGNORE_SESSION';
export const IGNORE_SESSION_HEADERS = { headers: { X_IGNORE_SESSION: 'true' } };

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private sessionService: SessionService, private config: AppConfigService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!this.config.config || request.url.startsWith('http') || request.url.startsWith('/')) {
      return next.handle(request);
    }

    if (request.headers.has(X_IGNORE_SESSION_HEADER)) {
      request.headers.delete(X_IGNORE_SESSION_HEADER);

      const req = request.clone({
        setParams: { userToken: 'demo_user' },
      });

      return next.handle(req);
    }

    return this.sessionService.currentSession.pipe(
      map((session) =>
        request.clone({
          setParams: { userToken: 'demo_user', sessionId: session },
        })
      ),
      switchMap((req) => next.handle(req))
    );
  }
}
