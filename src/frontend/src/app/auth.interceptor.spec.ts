import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AuthInterceptor, X_IGNORE_SESSION_HEADER } from './auth.interceptor';
import { SessionService } from './services/session.service';
import { of } from 'rxjs';
import { OAuthService, OAuthModule } from 'angular-oauth2-oidc';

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
      get currentSession() {
        return of('test123');
      },
    } as any;

    interceptor = new AuthInterceptor(sessionServiceMock, { config: {} } as any);

    httpRequestMock = {
      url: 'myapi',
      headers: { has: () => false, delete: () => {} },
      clone: (request: any) => request,
    };

    httpHandlerMock = { handle: () => of({}) };
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [AuthInterceptor],
      imports: [OAuthModule],
    })
  );

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  describe('intercept', () => {
    it('should check for X_IGNORE_SESSION_HEADER', () => {
      const spy = spyOn(httpRequestMock.headers, 'has');
      interceptor.intercept(httpRequestMock as any, httpHandlerMock as any);

      expect(spy).toHaveBeenCalledWith(X_IGNORE_SESSION_HEADER);
    });

    describe('with X_IGNORE_SESSION_HEADER', () => {
      beforeEach(() => {
        httpRequestMock.headers.has = () => true;
      });

      it('should delete header', () => {
        const spy = spyOn(httpRequestMock.headers, 'delete');
        interceptor.intercept(httpRequestMock as any, httpHandlerMock as any);

        expect(spy).toHaveBeenCalledWith(X_IGNORE_SESSION_HEADER);
      });

      it('should clone request with userToken in setParams', () => {
        const spy = spyOn(httpRequestMock, 'clone');
        interceptor.intercept(httpRequestMock as any, httpHandlerMock as any);

        expect(spy).toHaveBeenCalledWith({ setParams: { userToken: 'demo_user' } });
      });

      it('should call handle with new request', () => {
        const mockCloneReturn = { testRequest: 'test123' };
        httpRequestMock.clone = () => mockCloneReturn;

        const spy = spyOn(httpHandlerMock, 'handle');

        interceptor.intercept(httpRequestMock as any, httpHandlerMock as any);

        expect(spy).toHaveBeenCalledWith(mockCloneReturn);
      });
    });

    describe('without X_IGNORE_SESSION_HEADER', () => {
      it('should get currentSession from SessionService', () => {
        const spy = spyOnProperty(sessionServiceMock, 'currentSession').and.callThrough();

        interceptor.intercept(httpRequestMock as any, httpHandlerMock as any);

        expect(spy).toHaveBeenCalled();
      });

      it('should clone request with userToken in setParams', fakeAsync(() => {
        const spy = spyOn(httpRequestMock, 'clone');

        interceptor.intercept(httpRequestMock as any, httpHandlerMock as any).subscribe();

        tick(1);

        expect(spy).toHaveBeenCalledWith({
          setParams: { userToken: 'demo_user', sessionId: 'test123' },
        });
      }));

      it('should call handle with new request', fakeAsync(() => {
        const mockCloneReturn = { testRequest: 'test123' };
        httpRequestMock.clone = () => mockCloneReturn;

        const spy = spyOn(httpHandlerMock, 'handle').and.callThrough();

        interceptor.intercept(httpRequestMock as any, httpHandlerMock as any).subscribe();

        tick(1);

        expect(spy).toHaveBeenCalledWith(mockCloneReturn);
      }));
    });
  });
});
