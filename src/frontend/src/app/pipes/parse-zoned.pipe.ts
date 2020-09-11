import { Pipe, PipeTransform } from '@angular/core';
import { utcToZonedTime } from 'date-fns-tz';

@Pipe({
  name: 'parseZoned',
})
export class ParseZonedPipe implements PipeTransform {
  transform(dateString: string, timeZone: string): Date {
    return utcToZonedTime(dateString.endsWith('Z') ? dateString : dateString + 'Z', timeZone);
  }
}
