import { ReplacePipe } from './replace.pipe';

describe('ReplacePipe', () => {
  let pipe: ReplacePipe;

  beforeEach(() => {
    pipe = new ReplacePipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return value if strToReplace is not set', () => {
    expect(pipe.transform('replace me', undefined, 'replace')).toEqual('replace me');
  });

  it('should return value if replacementStr is not set', () => {
    expect(pipe.transform('replace me', 'me', undefined)).toEqual('replace me');
  });

  it('should return value if value is falsy', () => {
    expect(pipe.transform('', 'me', 'replaced!')).toEqual('');
  });

  it('should replace value using plain strings', () => {
    expect(pipe.transform('replace me', 'me', 'replaced!')).toEqual('replace replaced!');
  });

  it('should replace value using regex', () => {
    expect(pipe.transform('replace me in this string', '(me|this)', 'replaced!')).toEqual(
      'replace replaced! in replaced! string'
    );
  });
});
