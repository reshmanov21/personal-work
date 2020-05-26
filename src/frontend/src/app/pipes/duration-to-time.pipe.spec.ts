import { DurationToTimePipe } from './duration-to-time.pipe';

describe('DurationToTimePipe', () => {
  let pipe: DurationToTimePipe;

  beforeEach(() => {
    pipe = new DurationToTimePipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should transform from milliseconds by default', () => {
    expect(pipe.transform(1000)).toEqual('00:01');
  });

  it('should transform hours', () => {
    expect(pipe.transform(2, 'hours')).toEqual('02:00:00');
  });

  it('should transform minutes', () => {
    expect(pipe.transform(20, 'minutes')).toEqual('20:00');
  });
});
