import { Component, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Subject, Observable } from 'rxjs';
import {
  takeUntil,
  tap,
  map,
  repeat,
  takeWhile,
  switchMap,
  delay,
  take,
  filter,
  startWith,
  debounceTime,
} from 'rxjs/operators';
import { CodeframesService } from '../services/codeframes.service';

import {
  faInfoCircle,
  faRuler,
  faGlobeAmericas,
  faFileDownload,
  faEquals,
  faNotEqual,
  faFileCsv,
  faQuestionCircle,
} from '@fortawesome/free-solid-svg-icons';
import { faHandPointLeft } from '@fortawesome/free-regular-svg-icons';
import { CodeframeUpdate } from '../models/codeframe-update';
import { ActivatedRoute, Router } from '@angular/router';
import { CodeframeValidatorService } from '../services/codeframe-validator.service';

enum BuilderType {
  all,
  any,
  most,
  exact,
  one,
}

enum TestType {
  singleRule = 'single',
  allRules = 'all',
}

@Component({
  selector: 'app-codeframe-editor',
  templateUrl: './codeframe-editor.component.html',
  styleUrls: ['./codeframe-editor.component.scss'],
})
export class CodeframeEditorComponent implements AfterViewInit, OnDestroy {
  faInfoCircle = faInfoCircle;
  faQuestionCircle = faQuestionCircle;
  faRuler = faRuler;
  faGlobeAmericas = faGlobeAmericas;
  faHandPointLeft = faHandPointLeft;
  faFileDownload = faFileDownload;
  faEquals = faEquals;
  faNotEquals = faNotEqual;
  faFileCsv = faFileCsv;

  builderType = BuilderType;
  testType = TestType;

  private destroy$ = new Subject();
  private editors: { [key: string]: monaco.editor.ITextModel } = {};

  public speakerOptions = ['Either', 'Agent', 'Caller'];

  public monacoOptions: monaco.editor.IStandaloneEditorConstructionOptions = {
    // value: '',

    // Set this to false to not auto word wrap minified files
    // wordWrapMinified: true,

    // // try "same", "indent" or "none"
    // wrappingIndent: 'indent',
    // lineNumbers: 'off',
    // renderLineHighlight: 'none',
    theme: 'sempal',
    language: 'sempal',
    minimap: {
      enabled: false,
    },
    wordWrap: 'on',
    // automaticLayout: true,
    // scrollbar: {
    //   vertical: 'auto',
    // },
  };

  @ViewChild('scrollTo')
  public scrollToElement: ElementRef<HTMLElement>;

  public builderForm: FormGroup;
  public ruleForm: FormGroup;
  public builderResult: string;

  public testingInProgress = false;
  public codeframeProgressId: number;
  public codeframeProgress: CodeframeUpdate;
  public progressDisplayPercentage: string;
  public testingComplete = false;

  public get ruleHasValue(): boolean {
    return !!this.ruleForm.get('rule').value;
  }

  public get preCursorRuleHasValue(): boolean {
    return !!this.ruleForm.get('preCursorRule').value;
  }

  public get globalRuleHasValue(): boolean {
    return !!this.ruleForm.get('globalRule').value;
  }

  public readonly tier2List$: Observable<string[]>;
  public readonly tier3List$: Observable<string[]>;

  constructor(
    public codeframesService: CodeframesService,
    private validator: CodeframeValidatorService,
    fb: FormBuilder,
    route: ActivatedRoute,
    router: Router
  ) {
    this.builderForm = fb.group({
      text: ['', Validators.required],
      type: [BuilderType.all],
    });

    this.ruleForm = fb.group({
      rule: [''],
      speaker: [this.speakerOptions[1]],
      range: [''],
      preCursorRule: [''],
      preCursorSpeaker: [this.speakerOptions[1]],
      preCursorRange: [''],
      globalRule: [''],
      globalSpeaker: [this.speakerOptions[1]],
      tier1: [''],
      tier2: [''],
      tier3: [''],
      payload1Rule: [''],
      payload2Rule: [''],
      validFrom: [''],
      validTo: [''],
      testType: [this.testType.singleRule],
      testSet: ['', Validators.required],
    });

    this.tier2List$ = codeframesService.tier2Filter(
      this.ruleForm.valueChanges.pipe(
        startWith(this.ruleForm.value),
        map((form) => form.tier1)
      )
    );

    this.tier3List$ = codeframesService.tier3Filter(
      this.ruleForm.valueChanges.pipe(startWith(this.ruleForm.value))
    );

    route.queryParamMap
      .pipe(
        filter((x) => x.keys.length > 0),
        take(1)
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe((params) => {
        if (params.has('builder')) {
          try {
            this.builderForm.patchValue(this.deurlify(params.get('builder')));
          } catch (error) {
            console.warn('Failed to parse builder json', error);
          }
        }

        if (params.has('rules')) {
          try {
            this.ruleForm.patchValue(this.deurlify(params.get('rules')));
          } catch (error) {
            console.warn('Failed to parse rules json', error);
          }
        }
      });

    this.builderForm.valueChanges
      .pipe(
        tap((builder) => {
          router.navigate([], {
            relativeTo: route,
            queryParams: { builder: this.urlify(builder) },
            queryParamsHandling: 'merge',
            replaceUrl: true,
          });
        }),
        map((values) => this.buildRule(values.text, values.type)),
        takeUntil(this.destroy$)
      )
      .subscribe((rule) => (this.builderResult = rule));

    this.ruleForm.valueChanges
      .pipe(
        debounceTime(500),
        tap((values) => {
          this.validateEditor(this.editors.rule, values.rule);
          this.validateEditor(this.editors.preCursorRule, values.preCursorRule);
          this.validateEditor(this.editors.globalRule, values.globalRule);
          this.validateEditor(this.editors.payload1Rule, values.payload1Rule);
          this.validateEditor(this.editors.payload2Rule, values.payload2Rule);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((values) => {
        router.navigate([], {
          relativeTo: route,
          queryParams: { rules: this.urlify(values) },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      });
  }

  ngAfterViewInit(): void {
    this.codeframesService.codeframeSelected$.pipe(takeUntil(this.destroy$)).subscribe((rule) => {
      this.ruleForm.patchValue({
        rule: rule.category_rule_rule,
        speaker: rule.category_rule_speaker,
        range: rule.category_rule_range,
        preCursorRule: rule.category_rule_precursor_rule,
        preCursorSpeaker: rule.category_rule_precursor_speaker,
        preCursorRange: rule.category_rule_precursor_range,
        globalRule: rule.category_rule_global_rule,
        globalSpeaker: rule.category_rule_global_speaker,
        tier1: rule.category_rule_tier1,
        tier2: rule.category_rule_tier2,
        tier3: rule.category_rule_tier3,
        payload1Rule: rule.category_rule_payload1,
        payload2Rule: rule.category_rule_payload2,
        validFrom: rule.valid_from,
        validTo: rule.valid_to,
      });

      this.scrollToElement.nativeElement.scrollIntoView();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public initEditor(name: string, editor: monaco.editor.IEditor): void {
    const model = editor.getModel() as monaco.editor.ITextModel;

    if (model) {
      this.editors[name] = model;
    }
  }

  public runTest(): void {
    if (!this.ruleForm.valid) {
      return;
    }

    this.testingInProgress = true;
    this.testingComplete = false;
    this.codeframeProgressId = undefined;
    this.codeframeProgress = undefined;

    this.codeframesService
      .runTest({
        Rule: this.ruleForm.value.rule,
        Speaker: this.ruleForm.value.speaker,
        Range: this.ruleForm.value.range,
        PC_Rule: this.ruleForm.value.preCursorRule,
        PC_Speaker: this.ruleForm.value.preCursorSpeaker,
        PC_Range: this.ruleForm.value.preCursorRange,
        G_Rule: this.ruleForm.value.globalRule,
        G_Speaker: this.ruleForm.value.globalSpeaker,
        Tier1: this.ruleForm.value.tier1,
        Tier2: this.ruleForm.value.tier2,
        Tier3: this.ruleForm.value.tier3,
        Pay1: this.ruleForm.value.payload1Rule,
        Pay2: this.ruleForm.value.payload2Rule,
        valid_from: this.ruleForm.value.validFrom,
        valid_to: this.ruleForm.value.validTo,
        test_set: this.ruleForm.value.testSet,
        execute_all: this.ruleForm.value.testType === this.testType.allRules ? 'true' : 'false',
      })
      .pipe(
        tap((id) => (this.codeframeProgressId = id)),
        switchMap((id) =>
          this.codeframesService.getUpdate(id).pipe(
            tap((update) => {
              this.codeframeProgress = update;
              this.progressDisplayPercentage = Math.ceil(+update.percentage_complete) + '%';
              this.testingComplete = update.status === 'complete' || update.status === 'cancelled';
            }),
            delay(this.ruleForm.value.testType === this.testType.allRules ? 2500 : 1000),
            repeat(),
            takeWhile((update) => update.status !== 'complete' && update.status !== 'cancelled')
          )
        )
      )
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe({
        complete: () => {
          this.testingInProgress = false;
        },
      });
  }

  public cancelTest(): void {
    if (this.codeframeProgressId) {
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      this.codeframesService.cancelTest(this.codeframeProgressId).subscribe();
    }
  }

  public resetForm(): void {
    this.ruleForm.reset({
      rule: '',
      speaker: this.speakerOptions[1],
      range: '',
      preCursorRule: '',
      preCursorSpeaker: this.speakerOptions[1],
      preCursorRange: '',
      globalRule: '',
      globalSpeaker: this.speakerOptions[1],
      tier1: '',
      tier2: '',
      tier3: '',
      payload1Rule: '',
      payload2Rule: '',
      validFrom: '',
      validTo: '',
      testType: this.testType.singleRule,
      testSet: '',
    });
  }

  public appendTo(where: 'rule' | 'pre' | 'global', andOr?: 'and' | 'or' | undefined): void {
    const prePend = !!andOr ? ' ' + andOr.toUpperCase() + ' ' : '';

    let rule: AbstractControl;
    if (where === 'rule') {
      rule = this.ruleForm.get('rule');
    } else if (where === 'pre') {
      rule = this.ruleForm.get('preCursorRule');
    } else if (where === 'global') {
      rule = this.ruleForm.get('globalRule');
    }

    rule.setValue(rule.value + prePend + this.builderResult);

    this.builderForm.reset({
      text: '',
      type: BuilderType.all,
    });
  }

  private buildRule(text: string, type: BuilderType): string {
    if (!text) {
      return '';
    }

    let results: string;

    switch (type) {
      case BuilderType.all:
        results = 'CONTAINS["' + text + '"]';
        break;
      case BuilderType.any:
        results = 'CONTAINS["' + text.replace(/\s/g, '"] AND CONTAINS["') + '"]';
        break;
      case BuilderType.most:
        results = 'CONTAINS["' + text + '",80]';
        break;
      case BuilderType.exact:
        results = 'M["(!' + text.replace(/\s/g, ')(!') + ')"]';
        break;
      case BuilderType.one:
        if (text.indexOf(',') === -1) {
          results = 'CONTAINS["' + text.replace(/\s/g, '"] OR CONTAINS["') + '"]';
        } else {
          results = 'CONTAINS["' + text.replace(/\,/g, '"] OR CONTAINS["') + '"]';
        }
    }

    return results;
  }

  private validateEditor(editor: monaco.editor.ITextModel, value: string): void {
    if (editor) {
      monaco.editor.setModelMarkers(editor, 'ownwer', this.validator.validateRule(value));
    }
  }

  private urlify(object: any): string {
    return encodeURIComponent(btoa(JSON.stringify(object)));
  }

  private deurlify(str: string): any {
    return JSON.parse(atob(decodeURIComponent(str)));
  }
}
