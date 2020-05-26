import { UserDataService } from './user-data.service';

describe('UserDataService', () => {
  let service: UserDataService;

  beforeEach(() => {
    service = new UserDataService({} as any);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('setUserData() should push data to currentSession()', () => {
    // tslint:disable-next-line: no-string-literal
    const spy = spyOn(service['_currentUserData$'], 'next');

    service.setUserData('test' as any);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('test' as any);
  });
});
