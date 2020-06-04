import { Injectable, Inject } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from './services/app-config.service';

@Injectable()
export class BaseUrlInterceptor implements HttpInterceptor {
  constructor(private config: AppConfigService) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    console.log('new request', request.url);
    if (!this.config.config || request.url.startsWith('http') || request.url.startsWith('/')) {
      return next.handle(request);
    }

    request = request.clone({
      url: this.config.config.api_endpoint + request.url,
    });

    return next.handle(request);
  }
}
