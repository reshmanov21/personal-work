import { Injectable, Inject } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable, NEVER, EMPTY } from 'rxjs';
import { AppConfigService } from './services/app-config.service';
import { ErrorService } from './services/error.service';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';

@Injectable()
export class BaseUrlInterceptor implements HttpInterceptor {
  constructor(
    private config: AppConfigService,
    private errorService: ErrorService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!this.config.config || request.url.startsWith('http') || request.url.startsWith('/')) {
      return next.handle(request);
    }

    request = request.clone({
      url: this.config.config.api_endpoint + request.url,
    });

    return next.handle(request).pipe(
      catchError((error, caught) => {
        this.errorService.setError(error.status || 500, 'Something went wrong...', error);
        this.router.navigate(['error'], {
          skipLocationChange: true,
        });
        return EMPTY;
      })
    );
  }
}
