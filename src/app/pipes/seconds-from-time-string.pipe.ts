import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'secondsFromTimeString',
})
export class SecondsFromTimeStringPipe implements PipeTransform {
  transform(value: string): number {
    return new Date('1970-01-01T' + value + 'Z').getTime() / 1000;
  }
}
