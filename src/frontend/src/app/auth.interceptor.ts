import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SessionService } from './services/session.service';
import { AppConfigService } from './services/app-config.service';
import { AuthService } from './services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private sessionService: SessionService,
    private config: AppConfigService,
    private auth: AuthService
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!this.config.config || !request.url.startsWith(this.config.config.api_endpoint)) {
      return next.handle(request);
    }

    let setHeaders: { [param: string]: string };
    let setParams: { [param: string]: string };

    const accessToken = this.auth.getAccessToken();

    if (!request.headers.has('Authorization') && accessToken) {
      setHeaders = { Authorization: 'Bearer ' + accessToken };
    }

    if (this.sessionService.currentSession) {
      setParams = { sessionId: this.sessionService.currentSession };
    }

    return next.handle(
      request.clone({
        setHeaders,
        setParams,
      })
    );
  }
}
