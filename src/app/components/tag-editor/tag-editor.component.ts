import {
  Component,
  forwardRef,
  ViewChild,
  ElementRef,
  Input,
  HostBinding,
  OnDestroy,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormControl } from '@angular/forms';
import { faTimes, faPlus, faCircle, faTags } from '@fortawesome/free-solid-svg-icons';
import { guid } from 'src/app/models/guid';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

export interface AutoCompleteResult {
  name: string;
  shortDescription: string;
  longDescription: string;
}

export interface AutoCompleteFillResult {
  resultValue: string;
  cursorPosition?: number;
}

@Component({
  selector: 'app-tag-editor',
  templateUrl: './tag-editor.component.html',
  styles: [],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagEditorComponent),
      multi: true,
    },
  ],
})
export class TagEditorComponent implements ControlValueAccessor, OnDestroy {
  faTimes = faTimes;
  faTags = faTags;
  faPlus = faPlus;
  faCircle = faCircle;

  private readonly destroy$ = new Subject<void>();

  public readonly id = guid();

  public editingIndex: number | undefined = undefined;
  public tags: string[] = [];

  public autoCompleteResultHeight = 20;
  public autoCompleteListHeight = 0;
  public autoCompleteResults: AutoCompleteResult[] = [];
  public autoCompleteResultsIndex = 0;
  public autoCompleteShowDescriptions = false;

  public tagInputControl = new FormControl('');

  @HostBinding('class.grid')
  @HostBinding('class.grid-cols-1')
  @HostBinding('class.gap-4')
  grid = true;

  @Input()
  @HostBinding('class.font-mono')
  public monospace = false;

  @Input()
  public tagsOnBottom = false;

  @Input()
  public parseInput: (input: string) => string;

  @ViewChild('tagInput')
  private tagInputElement: ElementRef<HTMLInputElement>;

  private onInput = (
    _value: string,
    _cursorPosition: number
    // tslint:disable-next-line: semicolon
  ) => [];

  private onAutoCompleteFill = (
    value: string,
    selectedResult: AutoCompleteResult,
    cursorPosition: number
  ) => {
    const result = value.slice(0, cursorPosition) + selectedResult.name;

    return {
      resultValue: result + value.slice(cursorPosition),
      cursorPosition: result.length,
    } as AutoCompleteFillResult;
    // tslint:disable-next-line: semicolon
  };

  private onChange = (_: any) => {};

  constructor() {
    this.tagInputControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      this.autoCompleteResults =
        this.onInput(value, this.tagInputElement.nativeElement.selectionStart) ?? [];
      this.calcualteHeight();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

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

  registerOnAutoCompleteFill(
    fn: (
      value: string,
      selectedResult: AutoCompleteResult,
      cursorPosition: number
    ) => AutoCompleteFillResult
  ): void {
    this.onAutoCompleteFill = fn;
  }

  registerOnInput(fn: (value: string, cursorPosition: number) => AutoCompleteResult[]): void {
    this.onInput = fn;
  }

  registerOnChange(fn: (_: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(_fn: any): void {}

  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.tagInputControl.disable() : this.tagInputControl.enable();
  }

  public openAutoComplete(event: KeyboardEvent): void {
    event.stopPropagation();

    if (this.autoCompleteResults.length > 0) {
      this.autoCompleteShowDescriptions = !this.autoCompleteShowDescriptions;
      return;
    }

    const element = event.target as HTMLInputElement;
    this.autoCompleteResults = this.onInput(element.value, element.selectionStart) ?? [];
    this.calcualteHeight();
  }

  public arrowDown(event: KeyboardEvent): void {
    event.preventDefault();

    if (this.autoCompleteResults.length < 1) {
      return;
    }

    this.autoCompleteResultsIndex =
      (this.autoCompleteResultsIndex + 1) % this.autoCompleteResults.length;

    document
      .getElementById(this.id + '_autoCompleteIndex_' + this.autoCompleteResultsIndex)
      .scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
  }

  public arrowUp(event: KeyboardEvent): void {
    event.preventDefault();

    if (this.autoCompleteResults.length < 1) {
      return;
    }

    this.autoCompleteResultsIndex -= 1;

    if (this.autoCompleteResultsIndex < 0) {
      this.autoCompleteResultsIndex = this.autoCompleteResults.length - 1;
    }

    document
      .getElementById(this.id + '_autoCompleteIndex_' + this.autoCompleteResultsIndex)
      .scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
  }

  public addValue(event: KeyboardEvent): void {
    event.preventDefault();

    if (this.autoCompleteResults.length > 0) {
      event.stopPropagation();

      this.addAutoCompleteElement(this.autoCompleteResults[this.autoCompleteResultsIndex]);
      return;
    }

    if (!this.tagInputControl.value) {
      return;
    }

    let value = this.tagInputControl.value;

    if (this.parseInput) {
      value = this.parseInput(value);
    }

    if (this.editingIndex !== undefined) {
      this.tags[this.editingIndex] = value;
      this.editingIndex = undefined;
    } else {
      this.tags.push(value);
    }

    this.tagInputControl.reset('', { emitEvent: false });

    this.onChange(this.tags);
  }

  public addAutoCompleteElement(autoCompleteResult: AutoCompleteResult): void {
    const element = this.tagInputElement.nativeElement;

    const { resultValue, cursorPosition } = this.onAutoCompleteFill(
      this.tagInputControl.value,
      autoCompleteResult,
      element.selectionStart
    );

    this.tagInputControl.setValue(resultValue, { emitEvent: false });
    element.setSelectionRange(cursorPosition, cursorPosition);
    element.focus();

    this.clearAutoComplete();
  }

  public clearAutoComplete(): void {
    this.autoCompleteResults = [];
    this.autoCompleteResultsIndex = 0;
    this.autoCompleteShowDescriptions = false;
  }

  public editTag(index: number): void {
    if (this.editingIndex === index) {
      this.editingIndex = undefined;
      this.tagInputControl.reset('', { emitEvent: false });
    } else {
      this.editingIndex = index;
      this.tagInputControl.setValue(this.tags[index], { emitEvent: false });
      this.tagInputElement.nativeElement.focus();
    }
  }

  public removeAt(index: number, event: KeyboardEvent): void {
    event.stopPropagation();

    if (!!this.editingIndex) {
      this.editingIndex = undefined;
      this.tagInputControl.reset('', { emitEvent: false });
    }

    this.tags.splice(index, 1);
    this.onChange(this.tags);
  }
  private calcualteHeight(): void {
    this.autoCompleteListHeight =
      this.autoCompleteResultHeight * Math.min(this.autoCompleteResults.length, 15);
  }
}
