import { BlurOnClickDirective } from './blur-on-click.directive';

describe('BlurOnClickDirective', () => {
  const elemMock = {
    nativeElement: {
      blur: () => {}
    }
  };

  it('should create an instance', () => {
    const directive = new BlurOnClickDirective(elemMock as any);

    expect(directive).toBeTruthy();
  });

  it('should call blur() when element clicked', () => {
    const spy = spyOn(elemMock.nativeElement, 'blur');
    const directive = new BlurOnClickDirective(elemMock as any);

    directive.clickEvent();

    expect(spy).toHaveBeenCalled();
  });
});
