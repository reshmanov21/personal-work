import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from './services/app-config.service';
import { AuthService } from './services/auth.service';
import { getCurrentSystem } from './filter-system-provider';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private config: AppConfigService, private auth: AuthService) {}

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

    if (!request.params.has('sessionId')) {
      const system = getCurrentSystem();

      if (system?.sessionId) {
        setParams = {
          sessionId: system.sessionId,
          clientId: this.auth.selectedClientId,
          accountId: this.auth.selectedAccountId
         };
      }
    }

    return next.handle(
      request.clone({
        setHeaders,
        setParams,
      })
    );
  }
}
