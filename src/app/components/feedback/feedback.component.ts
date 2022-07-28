import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { Subject } from 'rxjs';
import { FeedbackService } from 'src/app/services/feedback.service';
import { SnackbarService } from 'src/app/services/snackbar.service';

@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.component.html',
  styles: [],
})
export class FeedbackComponent implements OnDestroy {
  public feedbackSaved$ = new Subject<void>();

  public feedbackForm = new FormGroup({
    userFeedback: new FormControl('', [Validators.required]),
  });

  constructor(
    private snackbar: SnackbarService,
    private feedbackService: FeedbackService,
    private bottomSheetRef: MatBottomSheetRef
  ) {}

  ngOnDestroy(): void {
    this.feedbackSaved$.complete();
  }

  public submitFeedback(): void {
    if (this.feedbackForm.valid) {
      this.feedbackService
        .submitFeedback(this.feedbackForm.value.userFeedback)
        // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
        .subscribe(
          (result) => {
            if (result) {
              this.feedbackSaved$.next();
              this.bottomSheetRef.dismiss();
              this.snackbar.openSnackbar('Thankyou, your feedback has been submitted', undefined, {
                duration: 4000,
              });
            } else {
              this.snackbar.openSnackbar(
                'There was an issue submitting your feedback.',
                undefined,
                {
                  duration: 4000,
                }
              );
            }
          },
          (error) => {
            this.snackbar.openSnackbar('There was an issue submitting your feedback', undefined, {
              details: error,
              duration: 4000,
            });
          }
        );
    }
  }
}
