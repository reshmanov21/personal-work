import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  public hasError = false;

  public code: number;
  public msg: string;
  public details: unknown;

  public setError(code: number, msg: string, details?: any): void {
    this.hasError = true;
    this.code = code;
    this.msg = msg;
    this.details = details;
  }

  public reset(): void {
    this.hasError = false;
    this.code = undefined;
    this.msg = undefined;
    this.details = undefined;
  }
}
