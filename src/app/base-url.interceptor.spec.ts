import { HttpRequest } from '@angular/common/http';
import { BaseUrlInterceptor } from './base-url.interceptor';

describe('BaseUrlInterceptor', () => {
  let interceptor: BaseUrlInterceptor;

  let httpRequestMock: { url: string; clone: (request: any) => any };
  let httpHandlerMock: { handle: jasmine.Spy };

  beforeEach(() => {
    interceptor = new BaseUrlInterceptor({
      config: { api_endpoint: 'http://localhost/api/' },
    } as any);

    httpRequestMock = {
      url: 'my-service',
      clone: (request: any) => request,
    };

    httpHandlerMock = {
      handle: jasmine.createSpy('handle'),
    };
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should prepend baseUrl to HttpRequests url', () => {
    interceptor.intercept(httpRequestMock as HttpRequest<unknown>, httpHandlerMock);

    expect(httpHandlerMock.handle).toHaveBeenCalledWith({
      url: 'http://localhost/api/my-service',
    } as any);
  });

  it('should call clone and handle methods', () => {
    spyOn(httpRequestMock, 'clone');

    interceptor.intercept(httpRequestMock as HttpRequest<unknown>, httpHandlerMock);

    expect(httpRequestMock.clone).toHaveBeenCalled();
    expect(httpHandlerMock.handle).toHaveBeenCalled();
  });
});
