import { Pipe, PipeTransform } from '@angular/core';
import { formatDuration } from 'date-fns';

@Pipe({
  name: 'durationToTime',
})
export class DurationToTimePipe implements PipeTransform {
  private formatInt(int: number): string {
    if (int < 10) {
      return `0${int}`;
    }
    return `${int}`;
  }

  transform(value: string | number, humanize = false): string {
    value = +value;

    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value / 60) % 60);
    const seconds = Math.floor(value % 60);

    if (humanize) {
      return formatDuration({
        hours,
        minutes,
        seconds,
      });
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
