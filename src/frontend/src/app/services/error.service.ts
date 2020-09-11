import { Injectable } from '@angular/core';
import { SnackbarService } from 'src/app/services/snackbar.service';

@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  constructor(private snackbarService: SnackbarService) {}

  public setError(code: number, msg: string, details?: any): void {
    console.error('Error thrown', code, msg, details);
    this.snackbarService.openSnackbar(msg, 'Close', { details });
  }
}
