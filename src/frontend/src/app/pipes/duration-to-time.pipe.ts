import { Pipe, PipeTransform } from '@angular/core';
import moment, { unitOfTime } from 'moment';

@Pipe({
  name: 'durationToTime'
})
export class DurationToTimePipe implements PipeTransform {
  private formatInt(int: number): string {
    if (int < 10) {
      return `0${int}`;
    }
    return `${int}`;
  }

  transform(value: number, unit: unitOfTime.DurationConstructor = 'milliseconds'): string {
    const duration = moment.duration(+value, unit);
    const seconds = duration.seconds();
    const minutes = duration.minutes();
    const hours = duration.hours();

    if (hours > 0) {
      return `${this.formatInt(hours)}:${this.formatInt(minutes)}:${this.formatInt(seconds)}`;
    }

    if (minutes > 0) {
      return `${this.formatInt(minutes)}:${this.formatInt(seconds)}`;
    }

    return `00:${this.formatInt(seconds)}`;
  }
}
