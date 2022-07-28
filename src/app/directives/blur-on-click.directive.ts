import { Directive, ElementRef, Renderer2, HostListener } from '@angular/core';

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[blurOnClick]',
})
export class BlurOnClickDirective {
  constructor(private elem: ElementRef<HTMLElement>) {}

  @HostListener('click')
  clickEvent(): void {
    this.elem.nativeElement.blur();
  }
}
