import { Component, Input, HostBinding } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-carousel-slide',
  template: `
    <div *ngIf="visible" class="h-full" @carouselAnimation>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
      :host {
        position: absolute;
        width: 100%;
        height: 100%;
        left: 0;
        top: 0;
      }
    `],
  animations: [
    trigger('carouselAnimation', [
      transition('void => *', [style({ opacity: 0 }), animate('300ms', style({ opacity: 1 }))]),
      transition('* => void', [animate('300ms', style({ opacity: 0 }))]),
    ]),
  ],
})
export class CarouselSlideComponent {
  @Input()
  title: string;

  @Input()
  @HostBinding('class.z-10')
  visible = true;
}
