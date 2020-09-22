import { Component, OnDestroy } from '@angular/core';
import { BookmarksService } from 'src/app/services/bookmarks.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, ReplaySubject } from 'rxjs';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { Loading } from 'src/app/models/loading';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-bookmarks',
  template: `
    <div class="p-4 bg-white shadow-lg">
      <div class="block mt-4">
        <h3 class="mb-2 text-lg text-gray-700">Your bookmarks</h3>

        <div class="flex my-4">
          <app-checkbox [(ngModel)]="copyDates"
            >Override current date filter with bookmarks</app-checkbox
          >
        </div>

        <app-alert
          *ngIf="(bookmarksService.bookmarks$ | async).data?.length === 0"
          class="my-2"
          type="info"
        >
          You have no bookmarks
        </app-alert>

        <app-alert [loading]="bookmarksService.bookmarks$ | async" class="my-2"></app-alert>

        <ul class="overflow-y-auto divide-y divide-gray-300" style="max-height: 400px;">
          <li
            class="flex items-center justify-between py-1 px-2"
            *ngFor="let bookmark of (bookmarksService.bookmarks$ | async).data"
          >
            <a tabindex="0" class="mr-2" (click)="loadBookmark(bookmark)">{{ bookmark }}</a>

            <app-promisable-button
              buttonClass="py-1 px-2 danger"
              [observable]="bookmarksService.bookmarks$"
              (clicked)="deleteBookmark(bookmark)"
            >
              <fa-icon [icon]="faTrash"></fa-icon>
            </app-promisable-button>
          </li>
        </ul>
      </div>

      <hr class="my-6" />

      <h3 class="mb-2 text-lg text-gray-700">Save a new bookmark</h3>

      <app-alert
        [loading]="saveBookmark$ | async"
        [errorsAndWarningsOnly]="true"
        class="block my-4"
      >
      </app-alert>

      <form #f class="flex items-stretch" [formGroup]="saveBookmarkForm">
        <input
          class="form-input flex-grow mr-4"
          formControlName="name"
          placeholder="Bookmark name"
          required
        />
        <app-promisable-button
          [disabled]="!saveBookmarkForm.valid"
          [observable]="saveBookmark$"
          (clicked)="save()"
        >
          Save bookmark
        </app-promisable-button>
      </form>
    </div>
  `,
  styles: [],
})
export class BookmarksComponent implements OnDestroy {
  faTrash = faTrash;

  private readonly destroy$ = new Subject<void>();

  public copyDates = true;
  public saveBookmarkForm: FormGroup;
  public saveBookmark$ = new ReplaySubject<Loading>(1);

  constructor(public bookmarksService: BookmarksService, fb: FormBuilder) {
    this.saveBookmarkForm = fb.group({
      name: ['', Validators.required],
    });
  }

  ngOnDestroy(): void {
    this.saveBookmark$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public loadBookmark(bookmark: string): void {
    if (bookmark) {
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      this.bookmarksService.getBookmark(bookmark, this.copyDates).subscribe();
    }
  }

  public deleteBookmark(bookmark: string): void {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.bookmarksService.deleteBookmark(bookmark).subscribe();
  }

  public save(): void {
    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.bookmarksService
      .saveNewBookmark(this.saveBookmarkForm.get('name').value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => this.saveBookmark$.next(result));

    this.saveBookmarkForm.reset({ name: '' });
  }
}
