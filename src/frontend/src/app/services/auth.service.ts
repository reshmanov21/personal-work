import { Injectable } from '@angular/core';
import { AuthConfig, OAuthService } from 'angular-oauth2-oidc';
import { AppConfigService } from './app-config.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public get loggedIn(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  public get idToken(): string {
    return this.oauthService.getIdToken();
  }

  public get token(): string {
    return this.oauthService.getAccessToken();
  }

  constructor(private oauthService: OAuthService, private config: AppConfigService) {}

  public startup() {
    console.log('now login please');

    return new Promise((res, rej) => {
      console.log(this.config.config);

      const authCodeFlowConfig: AuthConfig = {
        // Url of the Identity Provider
        issuer: this.config.config.aim_endpoint,

        // URL of the SPA to redirect the user to after login
        redirectUri: window.location.origin + '/',

        requireHttps: this.config.config.require_https,

        // The SPA's id. The SPA is registerd with this id at the auth-server
        // clientId: 'server.code',
        clientId: this.config.config.client_id,

        // Just needed if your auth server demands a secret. In general, this
        // is a sign that the auth server is not configured with SPAs in mind
        // and it might not enforce further best practices vital for security
        // such applications.
        // dummyClientSecret: 'secret',
        responseType: 'code',

        // set the scope for the permissions the client should request
        // The first four are defined by OIDC.
        // Important: Request offline_access to get a refresh token
        // The api scope is a usecase specific one
        scope: '',

        showDebugInformation: true,

        silentRefreshTimeout: 0.9,

        // Not recommented:
        // disablePKCI: true,
      };

      this.oauthService.configure(authCodeFlowConfig);

      this.oauthService
        .loadDiscoveryDocument()
        .then((_) => console.log('discovery', _))
        .catch((err) => console.error(err));

      return this.oauthService.loadDiscoveryDocumentAndLogin().then((success) => {
        console.log('loaded discovery');

        if (!success) {
          rej();
        }

        this.oauthService.setupAutomaticSilentRefresh();
        res(success);
      });
    });
  }

  public login(): void {
    this.oauthService.initLoginFlow();
  }

  public signout(): void {
    this.oauthService.logOut();
  }
}
