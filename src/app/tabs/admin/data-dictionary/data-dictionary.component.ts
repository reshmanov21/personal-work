import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { faEyeSlash } from '@fortawesome/free-regular-svg-icons';
import { faEdit, faGripVertical, faPlus, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { NgScrollbar } from 'ngx-scrollbar';
import { Observable, Subject } from 'rxjs';
import { takeUntil, tap } from 'rxjs/operators';
import { PromisableFieldComponent } from 'src/app/components/promisable-field/promisable-field.component';
import { FilterSystemProvider, FILTER_SYSTEM } from 'src/app/filter-system-provider';
import { DictionaryItem, FilterSystem } from 'src/app/models/filters-system';
import { Group, groupByArray } from 'src/app/models/group-by-array';
import { Loading } from 'src/app/models/loading';
import { DictionaryItemEditComponent } from './dictionary-item-edit/dictionary-item-edit.component';

@Component({
  providers: [FilterSystemProvider],
  selector: 'app-data-dictionary',
  templateUrl: './data-dictionary.component.html',
  styleUrls: ['data-dictionary.component.scss'],
})
export class DataDictionaryComponent implements OnInit, OnDestroy {
  faGripVertical = faGripVertical;
  faEdit = faEdit;
  faTrashAlt = faTrashAlt;
  faPlus = faPlus;
  faEyeSlash = faEyeSlash;

  private destroy$ = new Subject<void>();

  public rearrangeResult$: Observable<Loading>;
  public groups: Group<DictionaryItem>[] = [];

  public lockMovement = false;

  @ViewChild(NgScrollbar, { static: true })
  public scrollbar: NgScrollbar;

  constructor(
    @Inject(FILTER_SYSTEM) public readonly filterSystem: FilterSystem,
    private readonly bottomsheet: MatBottomSheet,
    private readonly cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setGroups();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public dropItem(event: CdkDragDrop<string[]>): void {
    if (event.previousContainer === event.container && event.previousIndex === event.currentIndex) {
      return;
    }

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }

    this.sendMoveUpdates();
  }

  public getConnectedList(): any[] {
    return this.groups.map((x) => x.key);
  }

  public dropGroup(event: CdkDragDrop<string[]>): void {
    if (event.previousIndex === event.currentIndex) {
      return;
    }

    moveItemInArray(this.groups, event.previousIndex, event.currentIndex);
    this.sendMoveUpdates();
  }

  public addgroup(): void {
    this.groups.push({
      key: 'New Group',
      values: [],
    });

    setTimeout(() => {
      this.scrollbar.scrollTo({ end: 0 });
    });
  }

  public deletegroup(index: number): void {
    this.groups.splice(index, 1);
  }

  public renameGroup(
    group: Group<DictionaryItem>,
    newName: string,
    field: PromisableFieldComponent
  ): void {
    console.log('triggered rename', group.key, newName);
    if (group.key === newName) {
      return;
    }
    group.key = newName;

    if (group.values.length > 0) {
      this.sendMoveUpdates(() => field.writeValue(group.key));
    } else {
      field.writeValue(group.key);
    }
  }

  public editItem(item: DictionaryItem): void {
    this.bottomsheet
      .open(DictionaryItemEditComponent, { data: item })
      .afterDismissed()
      // tslint:disable-next-line: angular-rxjs-takeuntil-before-subscribe
      .subscribe(() => this.cd.markForCheck());
  }

  private sendMoveUpdates(afterUpdate?: () => void): void {
    this.lockMovement = true;

    const items: DictionaryItem[] = [];

    let i = 0;
    for (const group of this.groups) {
      for (const item of group.values) {
        items.push(
          Object.assign(item, {
            control_group: group.key,
            sort_order: i,
          })
        );

        i++;
      }
    }

    this.rearrangeResult$ = this.filterSystem.updateDictionary(items).pipe(
      tap((result) => {
        this.lockMovement = result.loading;

        if (!result.loading) {
          if (afterUpdate) {
            afterUpdate();
          }
        }
      }),
      takeUntil(this.destroy$)
    );
  }

  private setGroups(): void {
    const copy = JSON.parse(JSON.stringify(this.filterSystem.dictionary));
    this.groups = groupByArray(copy, 'control_group');

    this.groups.sort(
      (a, b) =>
        Math.min(...a.values.map((x) => x.sort_order)) -
        Math.min(...b.values.map((x) => x.sort_order))
    );

    for (const group of this.groups) {
      group.values.sort((a, b) => a.sort_order - b.sort_order);
    }
  }
}
