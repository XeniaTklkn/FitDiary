import { Pipe, PipeTransform } from '@angular/core';

/** 75 -> "1 ч 15 мин" */
@Pipe({ name: 'duration', standalone: false })
export class DurationPipe implements PipeTransform {
  transform(minutes: number): string {
    const h = Math.floor(minutes / 60), m = minutes % 60;
    return h ? `${h} ч ${m} мин` : `${m} мин`;
  }
}
