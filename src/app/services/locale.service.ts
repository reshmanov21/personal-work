import { Injectable } from '@angular/core';
import { databaseTimestamp } from '../models/utils';
import { UserSettingsService } from './user-settings.service';

export type FormattingType = 'date' | 'time' | 'both';

export interface FormattingOptions {
  type?: FormattingType;
  format?: Intl.DateTimeFormatOptions;
}

@Injectable({
  providedIn: 'root',
})
export class LocaleService {
  private formatter: Intl.DateTimeFormat = Intl.DateTimeFormat();
  private resolvedOptions = this.formatter.resolvedOptions();

  public get locale(): string {
    return this.settingsService.settings.default.locale || this.resolvedOptions.locale;
  }

  public get timezone(): string {
    return this.settingsService.settings.default.timezone || this.resolvedOptions.timeZone;
  }

  public get weekStartsOn(): number {
    return this.weekStartLocale(this.locale);
  }

  constructor(private readonly settingsService: UserSettingsService) {}

  public format(date: Date | string, options?: FormattingOptions): string {
    if (typeof date === 'string') {
      if (/T/.test(date)) {
        date = databaseTimestamp(date);
      } else {
        date = new Date(date);
      }
    }

    const format = Object.assign({ timeZone: this.timezone }, options?.format);

    if (!options?.type || options.type === 'both') {
      return date.toLocaleString(this.locale, format);
    } else if (options.type === 'date') {
      return date.toLocaleDateString(this.locale, format);
    } else if (options.type === 'time') {
      return date.toLocaleTimeString(this.locale, format);
    }

    throw new Error(`Unknown formatting type ${JSON.stringify(options)}`);
  }

  // "copying stuff from stack overflow #6450"
  // https://stackoverflow.com/a/57102881
  private weekStart(region: string, language: string): number {
    const regionSat = 'AEAFBHDJDZEGIQIRJOKWLYOMQASDSY'.match(/../g);
    // tslint:disable-next-line: max-line-length
    const regionSun = 'AGARASAUBDBRBSBTBWBZCACNCODMDOETGTGUHKHNIDILINJMJPKEKHKRLAMHMMMOMTMXMZNINPPAPEPHPKPRPTPYSASGSVTHTTTWUMUSVEVIWSYEZAZW'.match(
      /../g
    );
    const languageSat = ['ar', 'arq', 'arz', 'fa'];
    const languageSun = 'amasbndzengnguhehiidjajvkmknkolomhmlmrmtmyneomorpapssdsmsnsutatethtnurzhzu'.match(
      /../g
    );

    return region
      ? regionSun.includes(region)
        ? 0
        : regionSat.includes(region)
        ? 6
        : 1
      : languageSun.includes(language)
      ? 0
      : languageSat.includes(language)
      ? 6
      : 1;
  }

  private weekStartLocale(locale: string): number {
    const parts = locale
      .toLowerCase()
      .match(
        /^([a-z]{2,3})(?:-([a-z]{3})(?=$|-))?(?:-([a-z]{4})(?=$|-))?(?:-([a-z]{2}|\d{3})(?=$|-))?/i
      );
    return this.weekStart(parts[4], parts[1]);
  }
}
