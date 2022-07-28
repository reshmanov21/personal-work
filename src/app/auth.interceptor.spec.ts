import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AuthInterceptor } from './auth.interceptor';
import { SessionService } from './services/session.service';
import { of, Observable } from 'rxjs';

describe('AuthInterceptor', () => {
  let interceptor: AuthInterceptor;

  let httpRequestMock: {
    url: string;
    headers: { has: (header: string) => boolean; delete: (header: string) => void };
    clone: (request: any) => any;
  };

  let httpHandlerMock: { handle: (request: any) => void };

  let sessionServiceMock: SessionService;

  beforeEach(() => {
    sessionServiceMock = {
      get currentSession(): Observable<string> {
        return of('test123');
      },
    } as any;

    interceptor = new AuthInterceptor(
      sessionServiceMock,
      {
        config: { api_endpoint: 'myapi' },
      } as any,
      {} as any
    );

    httpRequestMock = {
      url: 'myapi',
      headers: { has: () => false, delete: () => {} },
      clone: (request: any) => request,
    };

    httpHandlerMock = { handle: () => of({}) };
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [AuthInterceptor],
    })
  );

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });
});
