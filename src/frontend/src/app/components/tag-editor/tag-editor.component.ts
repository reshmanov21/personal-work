import { Component, forwardRef, ViewChild, ElementRef, Input, HostBinding } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { faTimes, faPlus, faCircle, faTags } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-tag-editor',
  template: `
    <div [class.row-start-2]="tagsOnBottom" class="flex flex-wrap items-center -m-1">
      <div class="m-1 flex items-stretch text-xs" *ngFor="let tag of tags; let index = index">
        <button
          class="px-2 bg-gray-200 text-gray-700 hover:bg-blue-200 hover:text-blue-700 outline-none rounded-l-lg rounded-r-none text-left break-all"
          [ngClass]="{
            'loading bg-blue-200 text-blue-700': index === editingIndex
          }"
          [disabled]="disabled"
          (click)="editTag(index)"
        >
          {{ tag }}
        </button>
        <button
          class="px-2 bg-gray-200 text-gray-500 hover:bg-red-200 hover:text-red-700 outline-none rounded-r-lg rounded-l-none"
          [disabled]="disabled"
          (click)="removeAt(index)"
        >
          <fa-icon [icon]="faTimes" [fixedWidth]="true"></fa-icon>
        </button>
      </div>
      <div *ngIf="!tags || tags.length < 1" class="m-1 text-gray-400 text-sm">No results</div>
    </div>
    <div class="relative flex">
      <input
        #tagInput
        type="text"
        class="form-input text-sm py-1 pr-10 w-full"
        [disabled]="disabled"
        [(ngModel)]="enteredText"
        (keydown.enter)="addValue($event)"
        autocomplete="off"
      />
      <button
        class="absolute right-0 p-1 self-center opacity-25"
        [ngClass]="{
          'cursor-not-allowed': !enteredText,
          'opacity-75 hover:opacity-100': enteredText
        }"
        [disabled]="!enteredText"
        (click)="addValue($event)"
      >
        <fa-stack class="flex items-center">
          <fa-icon
            class="text-gray-500"
            [icon]="faTags"
            [fixedWidth]="true"
            stackItemSize="2x"
            [transform]="'shrink-7'"
          ></fa-icon>
          <fa-icon
            class="text-blue-500"
            [icon]="faCircle"
            [fixedWidth]="true"
            [transform]="'shrink-3 right-7 up-6'"
            stackItemSize="1x"
          ></fa-icon>
          <fa-icon
            [icon]="faPlus"
            [inverse]="true"
            [fixedWidth]="true"
            [transform]="'shrink-8 right-7 up-6'"
            stackItemSize="1x"
          ></fa-icon>
        </fa-stack>
      </button>
    </div>
  `,
  styles: [],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagEditorComponent),
      multi: true,
    },
  ],
})
export class TagEditorComponent implements ControlValueAccessor {
  faTimes = faTimes;
  faTags = faTags;
  faPlus = faPlus;
  faCircle = faCircle;

  public editingIndex = undefined;
  public enteredText = '';
  public disabled = false;
  public tags: string[] = [];

  @HostBinding('class.grid')
  @HostBinding('class.grid-cols-1')
  @HostBinding('class.gap-4')
  grid = true;

  @Input()
  @HostBinding('class.font-mono')
  public monospace = false;

  @Input()
  public tagsOnBottom = false;

  @ViewChild('tagInput')
  private tagInput: ElementRef<HTMLInputElement>;

  writeValue(obj: any): void {
    if (!obj) {
      return;
    }

    if (Array.isArray(obj) && obj.every((x) => typeof x === 'string')) {
      this.tags = obj;
    } else {
      throw new Error('unknown type, needs to be string or array of strings');
    }
  }

  onChange = (_: any) => {};

  registerOnChange(fn: (_: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {}

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  public addValue(event: KeyboardEvent): void {
    event.preventDefault();

    if (!this.enteredText) {
      return;
    }

    if (this.editingIndex !== undefined) {
      this.tags[this.editingIndex] = this.enteredText;
      this.editingIndex = undefined;
    } else {
      this.tags.push(this.enteredText);
    }

    this.enteredText = '';

    this.onChange(this.tags);
  }

  public editTag(index: number): void {
    if (this.editingIndex === index) {
      this.editingIndex = undefined;
      this.enteredText = '';
    } else {
      this.editingIndex = index;
      this.enteredText = this.tags[index];
      this.tagInput.nativeElement.focus();
    }
  }

  public removeAt(index: number): void {
    if (this.editingIndex === index) {
      this.editingIndex = undefined;
      this.enteredText = undefined;
    }

    this.tags.splice(index, 1);
    this.onChange(this.tags);
  }
}
