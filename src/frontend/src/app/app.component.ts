import { Component, AfterViewInit, OnInit } from '@angular/core';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from 'src/app/services/auth.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { BookmarksComponent } from 'src/app/components/bookmarks/bookmarks.component';

import { versions } from 'src/environments/versions';

@Component({
  selector: 'app-root',
  template: `
    <div *ngIf="loggedIn" class="wrapper" [class.open]="menuOpen">
      <app-filters class="filters z-10 fixed md:sticky h-screen md:h-10 bg-white"></app-filters>
      <div
        class="menu-btn sticky top-0 flex items-center justify-center md:hidden h-10 w-10 md:mr-2 bg-gray-800"
      >
        <button
          blur
          class="h-6 w-6 text-sm
                  hover:text-gray-400 focus:text-gray-400 hover:bg-gray-700 focus:bg-gray-700
                  outline-none rounded transition-colors duration-300"
          (click)="menuOpen = !menuOpen"
          [ngClass]="{
            'text-gray-600': !menuOpen,
            'text-gray-400 bg-gray-700': menuOpen
          }"
        >
          <fa-icon [class.hidden]="menuOpen" [icon]="faBars"></fa-icon>
          <fa-icon [class.hidden]="!menuOpen" [icon]="faTimes"></fa-icon>
        </button>
      </div>

      <app-summary
        class="summary sticky top-0 bg-gray-800 md:bg-white text-white md:text-gray-800"
      ></app-summary>
      <app-tab-view class="tabs h-8 md:h-auto md:bg-white"></app-tab-view>
      <!-- <div class="account sticky top-0 bg-gray-800 md:bg-white text-white md:text-gray-800">
        <button class="btn" (click)="openBookmarks()">Set bookmarks</button>
      </div> -->
      <main class="main-view" cdkScrollable>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
  faBars = faBars;
  faTimes = faTimes;

  public loggedIn = false;
  public menuOpen = false;

  constructor(private auth: AuthService, private _bottomSheet: MatBottomSheet) {}

  ngOnInit(): void {
    document.getElementsByTagName('app-root')[0]?.setAttribute('app-version', JSON.stringify(versions));
  }

  ngAfterViewInit(): void {
    this.auth.startup().then(() => {
      this.loggedIn = true;
    });
  }

  public openBookmarks(): void {
    this._bottomSheet.open(BookmarksComponent);
  }
}
