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
    this.accessToken = this.oAuthService.getAccessToken();
    var hostName = window.location.hostname;
    var env = "";
    if(hostName.includes("dev")){
      env = "dev";
    } else if (hostName.includes("stg")){
      env = "stg";
    } else if (hostName.includes("prd")){
      env = "prd";
    }
    this.supersetURL = "https://247ci-"+this.auth.selectedClientId+"-reporting-"+env+".cloud.247-inc.net/login/";
  }

}