import { Component, OnInit } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-analytics-dashboard',
  templateUrl: './analytics-dashboard.component.html',
  styles: [
  ]
})
export class AnalyticsDashboardComponent implements OnInit {

  constructor(
    public oAuthService: OAuthService,
    public auth: AuthService
  ) { }

  public accessToken = "";
  public supersetURL = "";
  ngOnInit(): void {
    const analyticsUrl = this.auth.getAnalyticsUrl();
    if (analyticsUrl) {
      this.supersetURL = `${analyticsUrl}${
        this.auth.ANALYTICS_DASHBOARD_LOGIN_PATH
      }`;
    }
  }

}