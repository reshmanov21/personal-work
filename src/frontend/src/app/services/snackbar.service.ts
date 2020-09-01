import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { SnackbarComponent, SnackbarData } from '../components/snackbar/snackbar.component';

export interface SnackbarOptions {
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
          duration: options?.duration,
        },
        duration: options?.duration,
        horizontalPosition: 'end',
      } as MatSnackBarConfig<SnackbarData>)
      .onAction()
      .subscribe(() => options?.onAction && options.onAction());
  }
}
