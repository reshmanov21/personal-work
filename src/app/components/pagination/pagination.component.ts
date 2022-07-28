import {
  Component,
  OnInit,
  Input,
  ViewChild,
  ElementRef,
  Output,
  EventEmitter,
  ChangeDetectorRef,
} from '@angular/core';
import { faChevronLeft} from '@fortawesome/free-solid-svg-icons';

interface Button {
  dotted: boolean;
  next?: boolean;
  num?: number;
  disabled?: boolean;
  loading?: boolean;
}

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnInit {
  private _value = 1;
  private _max = 9;
  faChevronLeft = faChevronLeft;

  private lastTimeout: number;

  public get value(): number {
    return this._value;
  }

  @Input()
  public set value(v: number) {
    if (v === this._value) {
      return;
    }

    if (this.isDisabledItem(v) || this.isLoadingItem(v)) {
      let newVal = v;

      do {
        if (v > this._value) {
          newVal += 1;
        } else {
          newVal -= 1;
        }

        if (newVal > this.lengthNumber) {
          newVal = this.infinite ? 1 : this._value;
        } else if (newVal <= 0) {
          newVal = this.infinite ? this.lengthNumber : this._value;
        }
      } while (this.isDisabledItem(newVal) || this.isLoadingItem(newVal));

      this._value = newVal;
    } else {
      this._value = v;
    }

    this.activeClassMove = true;

    this.calculateButtons();

    this.valueChange.emit(v);
  }

  @Output()
  public valueChange = new EventEmitter<number>();

  @Input()
  public infinite = false;

  @Input()
  public progress = false;

  @Input()
  public notMargin = false;

  @Input()
  public buttonsDotted = false;

  @Input()
  public notArrows = false;

  @Input()
  public onlyArrows = false;

  @Input()
  public circle = false;

  @Input()
  public square = false;

  @Input()
  public disabled = false;

  @Input()
  public disabledItems: number[] = [];

  @Input()
  public loadingItems: number[] = [];

  @Input()
  public set length(v: number | string) {
    if (typeof v === 'number') {
      this.lengthNumber = v;
    } else {
      this.lengthNumber = Number.parseInt(v, 10);
    }

    this.calculateButtons();
  }

  public get max(): number {
    return this._max;
  }

  @Input()
  public set max(v: number) {
    this._max = v;
    this.calculateButtons();
  }

  @Input()
  public dottedNumber = 5;

  public lengthNumber = 1;
  public leftActive = 42;
  public activeClassMove = false;
  public buttons: Button[] = [];

  @ViewChild('pagination')
  public pagniation: ElementRef<HTMLElement>;

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.calculateButtons();
  }

  private isDisabledItem(item: number): boolean {
    return this.disabledItems.indexOf(item) !== -1;
  }

  private isLoadingItem(item: number): boolean {
    return this.loadingItems.indexOf(item) !== -1;
  }

  renderButtons(array: (number | string)[]): Button[] {
    const buttons: Button[] = [];

    array.forEach((item: number | string) => {
      if (item === '...>' || item === '<...') {
        buttons.push({ dotted: true, next: item === '...>' });
      } else if (typeof item === 'number') {
        buttons.push({
          dotted: false,
          num: item,
          disabled: this.isDisabledItem(item),
          loading: this.isLoadingItem(item),
        });
      }
    });

    return buttons;
  }

  getButtons(start: number = 1, end: number = 6): number[] {
    const buttons: number[] = [];

    if (!start || !end) {
      return buttons;
    }

    for (; start <= end; start++) {
      buttons.push(start);
    }

    return buttons;
  }

  private calculateButtons(): void {
    setTimeout(() => {
      const btn = document.getElementById(`btn${this._value}`);

      const offsetLeftPagination = this.pagniation.nativeElement.offsetLeft;
      this.leftActive = btn?.offsetLeft + offsetLeftPagination;

      if (this.lastTimeout) {
        clearTimeout(this.lastTimeout);
      }

      this.lastTimeout = setTimeout(() => {
        this.activeClassMove = false;
        this.cd.detectChanges();
      }, 300);

      this.cd.detectChanges();
    });

    const max = this.isMobile ? 5 : this.max;
    const even = max % 2 === 0 ? 1 : 0;
    const prevRange = Math.floor(max / 2);
    const nextRange = this.lengthNumber - prevRange + 1 + even;

    if (this.value >= prevRange && this.value <= nextRange && !this.buttonsDotted) {
      const start = this.value - prevRange + 2;
      const end = this.value + prevRange - 2 - even;

      this.buttons = this.renderButtons([
        1,
        '<...',
        ...this.getButtons(start, end),
        '...>',
        this.lengthNumber,
      ]);
    } else if (!this.buttonsDotted && this.lengthNumber > 6) {
      this.buttons = this.renderButtons([
        ...this.getButtons(1, prevRange),
        '...>',
        ...this.getButtons(nextRange, this.lengthNumber),
      ]);
    } else if (this.buttonsDotted || this.lengthNumber <= 6) {
      this.buttons = this.renderButtons([...this.getButtons(1, this.lengthNumber)]);
    } else {
      this.buttons = [];
    }
  }

  private get isMobile(): boolean {
    return window.innerWidth < 600;
  }

  public get getProgress(): number {
    let percent = 0;

    percent = (this.value * 100) / this.lengthNumber;

    return percent;
  }

  public previous(): void {
    const newVal = this.value - 1;
    if (newVal > 0) {
      this.value = newVal;
    } else if (this.infinite) {
      this.value = this.lengthNumber;
    }
  }

  public next(): void {
    const newVal = this.value + 1;
    if (newVal <= this.lengthNumber) {
      this.value = newVal;
    } else if (this.infinite) {
      this.value = 1;
    }
  }

  public dotted(button: Button): void {
    let newVal = (this.value === this.lengthNumber ? false : button.next)
      ? (this.value += this.dottedNumber)
      : (this.value -= this.dottedNumber);

    if (newVal > this.lengthNumber) {
      newVal = this.lengthNumber;
    } else if (newVal < 1) {
      newVal = 1;
    }

    this.value = newVal;
  }
}
