import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, Observable } from 'rxjs';
import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { shareReplay, tap } from 'rxjs/operators';
import {
  BookmarkError,
  DeleteBookmarkResult,
  FilterSystem,
  SaveBookmarkResult,
} from 'src/app/models/filters-system';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-bookmarks',
  template: `
    <div class="p-4 bg-white shadow-lg">
      <div>
        <h3 class="mb-2 text-lg text-gray-700">Your bookmarks</h3>

        <div class="flex my-4">
          <app-checkbox [(ngModel)]="copyDates"
            >Override current date filter with bookmarks</app-checkbox
          >
        </div>

        <app-alert *ngIf="!filterSystem.bookmarks" class="my-2" type="info">
          Loading your bookmarks...
        </app-alert>

        <app-alert
          *ngIf="filterSystem.bookmarks && filterSystem.bookmarks.length === 0"
          class="my-2"
          type="info"
        >
          You have no bookmarks
        </app-alert>

        <app-alert *ngIf="selectedBookmark" type="info">Loading {{ selectedBookmark }}</app-alert>
        <app-promisable-alert #loadingAlert></app-promisable-alert>

        <ul class="overflow-y-auto divide-y divide-gray-300" style="max-height: 400px;">
          <li
            class="flex items-center justify-between py-1 px-2"
            *ngFor="let bookmark of filterSystem.bookmarks"
          >
            <a tabindex="0" class="mr-2" (click)="loadingAlert.observable = loadBookmark(bookmark)">
              {{ bookmark }}
            </a>

            <app-promisable-button
              #deleteButton
              buttonClass="py-1 px-2 danger"
              (clicked)="deleteButton.observable = deleteBookmark(bookmark)"
            >
              <fa-icon [icon]="faTrash"></fa-icon>
            </app-promisable-button>
          </li>
        </ul>
      </div>

      <hr class="my-6" />

      <h3 class="mb-2 text-lg text-gray-700">Save a new bookmark</h3>

      <app-promisable-alert #saveAlert></app-promisable-alert>

      <form #f class="flex items-stretch" [formGroup]="saveBookmarkForm">
        <input
          class="form-input flex-grow mr-4"
          formControlName="name"
          placeholder="Bookmark name"
          required
        />
        <app-promisable-button
          #saveButton
          [disabled]="!saveBookmarkForm.valid"
          (clicked)="saveAlert.observable = saveButton.observable = save()"
        >
          Save bookmark
        </app-promisable-button>
      </form>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookmarksComponent implements OnDestroy {
  faTrash = faTrash;

  private readonly destroy$ = new Subject<void>();

  public copyDates = true;
  public saveBookmarkForm: FormGroup;
  public selectedBookmark: string;

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private cd: ChangeDetectorRef,
    fb: FormBuilder
  ) {
    this.saveBookmarkForm = fb.group({
      name: ['', Validators.required],
    });

    // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
    filterSystem.loadBookmarks().subscribe(() => cd.markForCheck());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public loadBookmark(bookmark: string): Observable<unknown> {
    this.selectedBookmark = bookmark;
    this.cd.markForCheck();

    return this.filterSystem.loadBookmark(bookmark, this.copyDates).pipe(
      tap(() => {
        this.selectedBookmark = undefined;
        this.cd.markForCheck();
      })
    );
  }

  public deleteBookmark(bookmark: string): Observable<DeleteBookmarkResult | BookmarkError> {
    return this.filterSystem.deleteBookmark(bookmark).pipe(tap(() => this.cd.markForCheck()));
  }

  public save(): Observable<SaveBookmarkResult | BookmarkError> {
    return this.filterSystem.saveBookmark(this.saveBookmarkForm.get('name').value).pipe(
      tap(() => {
        this.saveBookmarkForm.reset({ name: '' });
        this.cd.markForCheck();
      }),
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      shareReplay(1)
    );
  }
}
