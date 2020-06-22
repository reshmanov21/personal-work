import { Component, AfterViewInit } from '@angular/core';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from './services/auth.service';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { BookmarksComponent } from './components/bookmarks/bookmarks.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit {
  faBars = faBars;
  faTimes = faTimes;

  public loggedIn = false;

  public menuOpen = false;

  constructor(private auth: AuthService, private _bottomSheet: MatBottomSheet) {}

  ngAfterViewInit(): void {
    this.auth.startup().then(() => {
      this.loggedIn = true;
    });
  }

  public openBookmarks(): void {
    console.log('openning');

    this._bottomSheet.open(BookmarksComponent);
  }

  public logout() {
    this.auth.signout();
  }
}
