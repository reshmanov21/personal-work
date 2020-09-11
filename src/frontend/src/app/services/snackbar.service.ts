import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { SnackbarComponent, SnackbarData } from '../components/snackbar/snackbar.component';

export interface SnackbarOptions {
  details?: any;
  duration?: number;
  onAction?: () => void;
}

@Injectable({
  providedIn: 'root',
})
export class SnackbarService {
  constructor(private snackbar: MatSnackBar) {}

  public openSnackbar(message: string, action?: string, options?: SnackbarOptions): void {
    this.snackbar
      .openFromComponent(SnackbarComponent, {
        data: {
          message,
          action,
          details: options.details,
          duration: options?.duration,
        } as SnackbarData,
        duration: options?.duration,
        horizontalPosition: 'end',
      } as MatSnackBarConfig<SnackbarData>)
      .onAction()
      .subscribe(() => options?.onAction && options.onAction());
  }
}
