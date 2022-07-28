import {
  Component,
  OnDestroy,
  ViewChild,
  ElementRef,
  ComponentFactoryResolver,
  Injector,
  ApplicationRef,
  AfterViewInit,
  Input,
  OnChanges,
  SimpleChanges,
} from '@angular/core';

import { DomPortalOutlet } from '@angular/cdk/portal';
import { SpektrumService } from 'src/app/services/spektrum.service';

import {
  faPlus,
  faTimes,
  faEraser,
  faSearch,
  faAngleLeft,
  faAngleRight,
  faSpinner,
  faBookmark,
  faCircle,
  faEllipsisH,
  faCaretLeft,
  faCaretRight,
} from '@fortawesome/free-solid-svg-icons';
import { Observable, Subject } from 'rxjs';
import { takeUntil, map, tap, switchMapTo, startWith } from 'rxjs/operators';

import { AuthService } from 'src/app/services/auth.service';
import { Filter } from 'src/app/models/filters';
import { BookmarksComponent } from 'src/app/components/bookmarks/bookmarks.component';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { FilterSystem } from 'src/app/models/filters-system';
import { Group, groupByArray } from 'src/app/models/group-by-array';
import { FormControl } from '@angular/forms';

import Fuse from 'fuse.js';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss'],
})
export class FiltersComponent implements AfterViewInit, OnChanges, OnDestroy {
  faPlus = faPlus;
  faTimes = faTimes;
  faEraser = faEraser;
  faAngleLeft = faAngleLeft;
  faAngleRight = faAngleRight;
  faSpinner = faSpinner;
  faSearch = faSearch;
  faCircle = faCircle;
  faBookmark = faBookmark;
  faCaretLeft = faCaretLeft;
  faCaretRight = faCaretRight;

  private viewInitialised = false;
  private fuse: Fuse<Filter, Fuse.IFuseOptions<Filter>>;
  private readonly destroy$ = new Subject<void>();

  @Input()
  public filterSystem: FilterSystem;

  @ViewChild('filterOutlet')
  public filterOutlet: ElementRef<HTMLElement>;

  public filterSearchControl = new FormControl('');
  public groupedFilters$: Observable<Group<Filter<any>>[]>;
  public filterOptionsMenuOpen = false;

  constructor(
    public auth: AuthService,
    public spektrum: SpektrumService,
    private bottomSheet: MatBottomSheet,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    private appRef: ApplicationRef
  ) {}

  ngAfterViewInit(): void {
    this.viewInitialised = true;

    setTimeout(() => {
      this.initiliseFilters();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.viewInitialised) {
      (changes.filterSystem.previousValue as FilterSystem)?.destroyAllFilters();

      this.initiliseFilters();
    }
  }

  ngOnDestroy(): void {
    this.filterSystem.destroyAllFilters();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public openBookmarks(): void {
    this.bottomSheet.open(BookmarksComponent);
  }

  public openOrCreateFilter(item: Filter<string>): void {
    if (item.ref) {
      item.open();
    } else {
      this.createFilter(item);
    }
  }

  public createFilter(item: Filter<string>): void {
    item.createComponentInstance(
      new DomPortalOutlet(
        this.filterOutlet.nativeElement,
        this.componentFactoryResolver,
        this.appRef,
        this.injector
      )
    );
  }

  private initiliseFilters(): void {
    this.fuse = new Fuse(this.filterSystem.filters, {
      tokenize: true,
      threshold: 0.2,
      keys: [
        'dictionary.data_field',
        'dictionary.data_field_alias',
        'dictionary.data_alias_singular',
      ],
    });

    this.groupedFilters$ = this.filterSystem.filtersUpdated$.pipe(
      tap(() => {
        this.filterSystem.filters
          // if not exists and should be visible
          .filter((x) => !x.ref && x.shouldBeVisible)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .forEach((f) => {
            this.createFilter(f);
          });
      }),
      switchMapTo(this.filterSearchControl.valueChanges),
      startWith(this.filterSearchControl.value),
      map((value) => {
        if (value) {
          return [{ key: 'Results', values: this.fuse.search(value).map((x) => x.item) }];
        }

        const group = groupByArray(
          this.filterSystem.filters.filter((f) => f.dictionary.control_group),
          (f) => f.dictionary.control_group
        );

        group.sort(
          (a, b) =>
            Math.min(...a.values.map((x) => x.dictionary.sort_order)) -
            Math.min(...b.values.map((x) => x.dictionary.sort_order))
        );

        group.forEach((g) => {
          g.values.sort((a, b) => a.dictionary.sort_order - b.dictionary.sort_order);
        });

        return group;
      }),
      takeUntil(this.destroy$)
    );
  }
}
