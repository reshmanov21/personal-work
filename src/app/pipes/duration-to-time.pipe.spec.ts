import { DurationToTimePipe } from './duration-to-time.pipe';

describe('DurationToTimePipe', () => {
  let pipe: DurationToTimePipe;

  beforeEach(() => {
    pipe = new DurationToTimePipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should transform from seconds', () => {
    expect(pipe.transform(1)).toEqual('00:01');
  });

  it('humanise should transform to words', () => {
    expect(pipe.transform(1, { humanize: true })).toEqual('1 second');
  });
});
