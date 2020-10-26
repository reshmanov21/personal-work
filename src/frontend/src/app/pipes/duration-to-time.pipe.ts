import { Pipe, PipeTransform } from '@angular/core';
import { formatDuration } from 'date-fns';

@Pipe({
  name: 'durationToTime',
})
export class DurationToTimePipe implements PipeTransform {
  private formatInt(int: number): string {
    int = Math.floor(int);

    if (int < 10) {
      return `0${int}`;
    }
    return `${int}`;
  }

  transform(
    value: string | number,
    options?: { humanize?: boolean; approximate?: boolean }
  ): string {
    value = +value;

    const hours = Math.floor(value / 3600);
    const minutes = options?.approximate && hours > 0 ? 0 : Math.floor((value / 60) % 60);
    const seconds = options?.approximate && (hours > 0 || minutes > 0) ? 0 : value % 60;

    if (options?.humanize) {
      return (
        formatDuration({
          hours,
          minutes,
          seconds,
        }) || 'Instant'
      );
    }

    if (hours > 0) {
      return `${this.formatInt(hours)}:${this.formatInt(minutes)}:${this.formatInt(seconds)}`;
    }

    if (minutes > 0) {
      return `${this.formatInt(minutes)}:${this.formatInt(seconds)}`;
    }

    return `00:${this.formatInt(seconds)}`;
  }
}
