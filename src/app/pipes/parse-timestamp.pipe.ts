import { Pipe, PipeTransform } from '@angular/core';
import { databaseTimestamp } from '../models/utils';

@Pipe({
  name: 'parseTimestamp',
})
export class ParseTimestampPipe implements PipeTransform {
  transform(timestamp: string): Date {
    return databaseTimestamp(timestamp);
  }
}
