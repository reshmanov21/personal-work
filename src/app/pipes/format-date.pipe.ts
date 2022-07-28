import { Pipe, PipeTransform } from '@angular/core';
import { FormattingOptions, LocaleService } from '../services/locale.service';

@Pipe({
  name: 'formatDate',
})
export class FormatDatePipe implements PipeTransform {
  constructor(private localeService: LocaleService) {}

  transform(timestamp: Date | string, options?: FormattingOptions): string {
    return this.localeService.format(timestamp, options);
  }
}
