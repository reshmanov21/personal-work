import { Pipe, PipeTransform } from '@angular/core';
import { parseISO } from 'date-fns';

@Pipe({
  name: 'dfnsParseISO',
})
export class DfnsParseISOPipe implements PipeTransform {
  public transform(value: string, options?: { additionalDigits?: 0 | 1 | 2 }): Date {
    return parseISO(value, options);
  }
}
