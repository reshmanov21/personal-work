import { formatISO } from 'date-fns';

export function toISODateString(date: Date): string {
  return formatISO(date, { representation: 'date' });
}

export function databaseTimestamp(timestamp: string): Date {
  return new Date(timestamp.endsWith('Z') ? timestamp : timestamp + 'Z');
}

export function databaseError(response: any): string {
  return response[Object.keys(response).find((key) => key.match(/_Error/))];
}

export function databaseWarning(response: any): string {
  return response[Object.keys(response).find((key) => key.match(/_Warning/))];
}
