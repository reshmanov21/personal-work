import { Pipe, PipeTransform } from '@angular/core';
import { formatDistanceToNow } from 'date-fns';

@Pipe({
  name: 'dfnsFormatDistanceToNow',
})
export class DfnsFormatDistanceToNowPipe implements PipeTransform {
  transform(
    date: Date,
    options?: {
      includeSeconds?: boolean;
      addSuffix?: boolean;
      locale?: Locale;
    }
  ): string {
    return formatDistanceToNow(date, options);
  }
}
