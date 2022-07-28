import {
  Component,
  OnInit,
  ViewChildren,
  QueryList,
  AfterViewInit,
  ContentChildren,
  Input,
} from '@angular/core';
import { CarouselSlideComponent } from '../carousel-slide/carousel-slide.component';
import {
  faArrowLeft,
  faArrowRight,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-carousel',
  templateUrl: './carousel.component.html',
  styleUrls: [`./carousel.component.scss`],
})
export class CarouselComponent implements AfterViewInit {
  faArrowLeft = faChevronLeft;
  faArrowRight = faChevronRight;

  private timer: number;

  @Input()
  public nextInterval = 12000;

  @ContentChildren(CarouselSlideComponent)
  slides: QueryList<CarouselSlideComponent>;

  public slideArray: CarouselSlideComponent[] = [];
  public title: string;

  public currentSlide = 0;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.slideArray = this.slides.toArray();
      this.calculate();

      this.timer = setInterval(() => {
        this.currentSlide = (this.currentSlide + 1) % this.slides.length;
        this.calculate();
      }, this.nextInterval);
    });
  }

  setSlide(index: number): void {
    clearInterval(this.timer);
    this.currentSlide = index;
    this.calculate();
  }

  previous(): void {
    clearInterval(this.timer);
    this.currentSlide -= 1;

    if (this.currentSlide < 0) {
      this.currentSlide = this.slides.length - 1;
    }

    this.calculate();
  }

  next(): void {
    clearInterval(this.timer);
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    this.calculate();
  }

  calculate(): void {
    this.title = this.slideArray[this.currentSlide].title;

    this.slideArray.forEach((slide, index) => {
      slide.visible = this.currentSlide === index;
    });
  }
}
