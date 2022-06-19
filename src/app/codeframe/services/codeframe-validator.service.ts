import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CodeframeValidatorService {
  public validateRule(rawRuleInput: string): monaco.editor.IMarkerData[] {
    const errors = [];

    // create rule array
    const ruleLineArray = rawRuleInput.split('\n');

    // create flat rule
    let findRegexp = /\n/g;
    const rule = rawRuleInput.replace(findRegexp, '');

    // CHECKING ROUNDED BRACKETS
    const LRB = rule.split('(').length - 1;
    const RRB = rule.split(')').length - 1;

    let errorStartPosition: number;
    let errorEndPosition: any;
    let errorMessage: string;

    if (LRB !== RRB) {
      errorStartPosition = rule.length - 1;
      errorEndPosition = errorStartPosition + 1;
      errorMessage = 'Unbalanced round brackets';
    }

    // SPLIT RULE UP INTO ELEMENTS
    let ruleSemisplit = rule.replace(/AND/g, ';');
    ruleSemisplit = ruleSemisplit.replace(/OR/g, ';');
    const ruleArray = ruleSemisplit.split(';');

    // PARSE SQUARE BRACKET ELEMENTS
    const SB = ruleArray.filter(this.squareBrackets);
    if (SB.length !== 0) {
      errorStartPosition = rule.indexOf(SB[0].trim());
      errorEndPosition = errorStartPosition + SB[0].trim().length;
      errorMessage = 'Unbalanced square brackets in this expression';
      errors.push(this.addError(errorStartPosition, errorEndPosition, errorMessage, ruleLineArray));
    }

    // PARSE QUOTES
    const QU = ruleArray.filter(this.quotes);
    if (QU.length !== 0) {
      errorStartPosition = rule.indexOf(QU[0].trim());
      errorEndPosition = errorStartPosition + QU[0].trim().length;
      errorMessage = 'Unbalanced quotes in this expression';
      errors.push(this.addError(errorStartPosition, errorEndPosition, errorMessage, ruleLineArray));
    }

    // PARSE CURLIES
    const CU = ruleArray.filter(this.curlyBraces);
    if (CU.length !== 0) {
      errorStartPosition = rule.indexOf(CU[0].trim());
      errorEndPosition = errorStartPosition + CU[0].trim().length;
      errorMessage = 'Unbalanced curly braces in this expression';
      errors.push(this.addError(errorStartPosition, errorEndPosition, errorMessage, ruleLineArray));
    }

    // Swap out correct syntax
    // contains_regexp=/CONTAINS\[\"[A-Za-z0-9 {}|]+?\"\]/g;
    findRegexp = /CONTAINS\[\".+?\"\]/g;
    let ruleSubbed = ruleSemisplit.replace(findRegexp, '');

    findRegexp = /M\[\".*?\"\]/g;
    ruleSubbed = ruleSubbed.replace(findRegexp, '');

    findRegexp = /ADJ\[\".*?\"\]=\".*?\"/g;
    ruleSubbed = ruleSubbed.replace(findRegexp, '');

    findRegexp = /VERB\[\".*?\"\]=\".*?\"/g;
    ruleSubbed = ruleSubbed.replace(findRegexp, '');

    findRegexp = /[\(\)]+/g;
    ruleSubbed = ruleSubbed.replace(findRegexp, '');

    const ruleSubbedArray = ruleSubbed.split(';');

    const leftovers = ruleSubbedArray.filter(this.anythingLeft);
    if (leftovers.length > 0) {
      errorStartPosition = rule.indexOf(leftovers[0].trim());
      errorEndPosition = errorStartPosition + leftovers[0].trim().length;
      errorMessage = 'errors in expression';
      errors.push(this.addError(errorStartPosition, errorEndPosition, errorMessage, ruleLineArray));
    }

    return errors;
  }

  private addError(
    startColumn: number,
    endColumn: number,
    message: any,
    ruleLineArray: string | any[]
  ): monaco.editor.IMarkerData {
    let startLineNumber: number;
    let endLineNumber: number;

    for (let i = 0; i < ruleLineArray.length; i++) {
      if (ruleLineArray[i].length > startColumn) {
        startLineNumber = i + 1;
        break;
      } else {
        startColumn -= ruleLineArray[i].length;
      }
    }

    for (let i = 0; i < ruleLineArray.length; i++) {
      if (ruleLineArray[i].length >= endColumn) {
        endLineNumber = i + 1;
        break;
      } else {
        endColumn -= ruleLineArray[i].length;
      }
    }

    return {
      startLineNumber,
      startColumn,
      endLineNumber,
      endColumn,
      message,
      severity: monaco.MarkerSeverity.Error,
    };
  }

  private squareBrackets(value: any): boolean {
    // Couting square brackets
    const LSB = value.split('[').length - 1;
    const RSB = value.split(']').length - 1;
    return LSB !== RSB;
  }

  private quotes(value: any): boolean {
    // Couting quotes
    const numberOfQuotes = value.split('"').length - 1;
    return numberOfQuotes % 2 !== 0;
  }

  private curlyBraces(value: any): boolean {
    // Couting square brackets
    const LCB = value.split('{').length - 1;
    const RCB = value.split('}').length - 1;
    return LCB !== RCB;
  }

  private anythingLeft(value: string): boolean {
    const findRegexp = /\s/g;
    const spacesRemoved = value.replace(findRegexp, '');
    return spacesRemoved.length > 0;
  }
}
