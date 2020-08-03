import { Component, OnDestroy } from '@angular/core';
import { BookmarksService } from 'src/app/services/bookmarks.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-bookmarks',
  template: `
    <div class="p-4 bg-white shadow-lg">
      <div class="block mt-4">
        <h3 class="mb-2 text-lg text-gray-700">Your bookmarks</h3>

        <div class="flex my-4">
          <label class="flex items-center">
            <input type="checkbox" class="form-checkbox" [(ngModel)]="copyDates" />
            <span class="ml-2">Override current date filter with bookmarks</span>
          </label>
        </div>

        <app-alert
          *ngIf="(bookmarksService.bookmarks$ | async) === null"
          class="my-2"
          type="warn"
          message="Loading your bookmarks..."
        ></app-alert>

        <app-alert
          *ngIf="(bookmarksService.bookmarks$ | async)?.length === 0"
          class="my-2"
          type="info"
          message="You have no bookmarks!"
        ></app-alert>

        <ul class="overflow-y-auto divide-y divide-gray-300" style="max-height: 400px;">
          <li
            class="flex items-center justify-between py-1 px-2"
            *ngFor="let bookmark of bookmarksService.bookmarks$ | async"
          >
            <a tabindex="0" class="mr-2" (click)="loadBookmark(bookmark)">{{ bookmark }}</a>

            <button
              #button
              class="py-1 px-2 text-red-500 hover:text-red-700"
              (click)="deleteBookmark(bookmark, button)"
              title="Delete Bookmark"
            >
              <fa-icon [icon]="faTrash"></fa-icon>
            </button>
          </li>
        </ul>
      </div>

      <hr class="my-6" />

      <h3 class="mb-2 text-lg text-gray-700">Save a new bookmark</h3>

      <form #f class="flex items-stretch" [formGroup]="saveBookmarkForm">
        <input
          class="form-input flex-grow mr-4"
          formControlName="name"
          placeholder="Bookmark name"
          required
        />
        <button
          class="btn"
          [class.loading]="saveLoading"
          [disabled]="!saveBookmarkForm.valid || saveLoading"
          (click)="save()"
        >
          Save bookmark
        </button>
      </form>
    </div>
  `,
  styles: [],
})
export class BookmarksComponent implements OnDestroy {
  faTrash = faTrash;

  private destroy$ = new Subject<void>();

  public copyDates = true;
  public saveBookmarkForm: FormGroup;

  public saveLoading = false;

  constructor(public bookmarksService: BookmarksService, fb: FormBuilder) {
    this.saveBookmarkForm = fb.group({
      name: ['', Validators.required],
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public loadBookmark(bookmark: string): void {
    if (bookmark) {
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      this.bookmarksService.getBookmark(bookmark, this.copyDates).subscribe();
    }
  }

  public deleteBookmark(bookmark: string, button: HTMLButtonElement): void {
    button.classList.remove('text-red-500', 'hover:text-red-700');
    button.classList.add('loading', 'text-gray-500', 'cursor-not-allowed');
    button.disabled = true;

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.bookmarksService.deleteBookmark(bookmark).subscribe();
  }

  public save(): void {
    this.saveLoading = true;

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    this.bookmarksService.saveNewBookmark(this.saveBookmarkForm.get('name').value).subscribe(() => {
      this.saveLoading = false;
    });
  }
}
