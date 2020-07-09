import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-promisable-button',
  template: `
    <button [class]="'btn ' + buttonClass" (click)="run()" [disabled]="disabled || loading">
      {{ buttonText }}
      <fa-icon
        *ngIf="loading"
        class="ml-4"
        [class.error]="error"
        [icon]="['fas', 'spinner']"
        [spin]="true"
      ></fa-icon>
    </button>
  `,
  styleUrls: ['./promisable-button.component.scss'],
})
export class PromisableButtonComponent implements OnInit {
  @Input()
  public promise: () => Promise<unknown>;

  @Input()
  public disabled = false;

  @Input()
  public buttonText: string;

  @Input()
  public buttonClass: string;

  @Output()
  public promiseResult = new EventEmitter<unknown>();

  @Output()
  public promiseError = new EventEmitter<unknown>();

  public loading = false;
  public error = false;

  constructor() {}

  ngOnInit(): void {}

  public run(): void {
    this.loading = true;

    this.promise()
      .then((res) => {
        this.promiseResult.emit(res);
      })
      .catch((err) => {
        this.error = true;
        this.promiseError.emit(err);
      })
      .finally(() => (this.loading = false));
  }
}
