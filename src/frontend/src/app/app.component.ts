import { Component, AfterViewInit, OnInit } from '@angular/core';
import { faBars, faTimes, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from 'src/app/services/auth.service';
import { ErrorService } from './services/error.service';

import { versions } from 'src/environments/versions';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  template: `
    <div
      *ngIf="!loggedIn && !errorService.hasError"
      style="
          width: 100vw;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: white;
        "
    >
      <div
        style="
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-size: 1rem;
            color: #667eea;
          "
      >
        <img style="height: 14rem;" src="assets/CustomerView_Vertical.png" />
        <p style="margin-top: 2rem;">
          <span *ngIf="!showSlowMessage" class="animate-fadein">Logging in</span>
          <span *ngIf="showSlowMessage" class="animate-fadein">
            Sorry it appears to be taking a while to login. <br />Sit tight. We will let you know if
            anything is wrong.
            <fa-icon class="ml-4 text-blue-500" [icon]="faSpinner" [spin]="true"></fa-icon>
          </span>
        </p>
      </div>
    </div>
    <div *ngIf="loggedIn && !errorService.hasError" class="wrapper" [class.open]="menuOpen">
      <app-filters class="filters z-10 fixed md:sticky h-screen md:h-10 bg-white"></app-filters>
      <div
        class="menu-btn sticky top-0 flex items-center justify-center md:hidden h-10 w-10 md:mr-2 bg-gray-800"
      >
        <button
          blurOnClick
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
      <main class="main-view" cdkScrollable>
        <router-outlet></router-outlet>
      </main>
      <app-spektrum></app-spektrum>
    </div>
    <router-outlet *ngIf="errorService.hasError"></router-outlet>
  `,
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
  faBars = faBars;
  faTimes = faTimes;
  faSpinner = faSpinner;

  public loggedIn = false;
  public showSlowMessage = false;
  public menuOpen = false;

  constructor(
    public errorService: ErrorService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    document
      .getElementsByTagName('app-root')[0]
      ?.setAttribute('app-version', JSON.stringify(versions));
  }

  ngAfterViewInit(): void {
    setTimeout(() => (this.showSlowMessage = true), 3000);

    this.auth
      .startup()
      .then(() => {
        this.loggedIn = true;
      })
      .catch((reason) => {
        this.errorService.setError(
          401,
          'There was an issue in finding the authentication server, please let us know of this error if this persisits.',
          reason
        );

        this.router.navigate(['error'], {
          skipLocationChange: true,
        });
      });
  }
}
