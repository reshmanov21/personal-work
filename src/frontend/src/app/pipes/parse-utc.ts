import { Pipe, PipeTransform } from '@angular/core';
import { parseISO } from 'date-fns';

@Pipe({
  name: 'parseUTC',
})
export class ParseUtcPipe implements PipeTransform {
  transform(dateString: string): Date {
    return parseISO(dateString.endsWith('Z') ? dateString : dateString + 'Z');
  }
}
