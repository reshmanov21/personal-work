import { Component, AfterViewInit } from '@angular/core';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from './services/auth.service';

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

  constructor(private auth: AuthService) {}

  ngAfterViewInit(): void {
    console.log('starting up');

    this.auth.startup().then(() => {
      console.log('logged in');

      this.loggedIn = true;
    });
  }
}
