import { Injectable } from '@angular/core';
import { SnackbarOptions, SnackbarService } from 'src/app/services/snackbar.service';

@Injectable({
  providedIn: 'root',
})
export class ErrorService {
  constructor(private snackbarService: SnackbarService) {}

  public setError(msg: string, details?: SnackbarOptions): void {
    details = Object.assign({ duration: 5000 }, details);

    console.error('Error thrown', msg, details);
    this.snackbarService.openSnackbar(msg, 'Close', details);
  }
}
