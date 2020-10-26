import { Injectable } from '@angular/core';
import { SnackbarOptions, SnackbarService } from 'src/app/services/snackbar.service';

@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  constructor(private snackbarService: SnackbarService) {}

  public setError(code: number, msg: string, details?: SnackbarOptions): void {
    console.error('Error thrown', code, msg, details);
    this.snackbarService.openSnackbar(msg, 'Close', { details });
  }
}
