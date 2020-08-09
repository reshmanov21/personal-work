import { Injectable } from '@angular/core';
import { AppConfigService } from './app-config.service';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';
import { ReplaySubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private _userName = new ReplaySubject<string>(1);

  public readonly userName$ = this._userName.asObservable();

  constructor(private config: AppConfigService, private oauthService: OAuthService) {}

  public startup(): Promise<boolean> {
    return new Promise((res, rej) => {
      if (this.config.config.ignore_auth) {
        res(true);
        return;
      }

      let issuerUrl = '';

      if (this.config.config.iam_endpoint.startsWith('http')) {
        issuerUrl = this.config.config.iam_endpoint;
      } else {
        issuerUrl = window.location.origin + this.config.config.iam_endpoint;
      }

      const authCodeFlowConfig: AuthConfig = {
        // Url of the Identity Provider
        issuer: issuerUrl,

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
        scope: 'offline_access',

        showDebugInformation: true,

        silentRefreshTimeout: 0.9,

        // Not recommented:
        // disablePKCI: true,
      };

      this.oauthService.configure(authCodeFlowConfig);

      return this.oauthService
        .loadDiscoveryDocumentAndLogin()
        .then((success) => {
          if (!success) {
            rej('failed to load discovery document and login');
          }

          this._userName.next(
            (this.oauthService.getIdentityClaims() as any)?.preferred_username ?? 'Logged out'
          );

          this.oauthService.setupAutomaticSilentRefresh();
          res(success);
        })
        .catch((reason) => rej(reason));
    });
  }

  public getAccessToken(): string {
    return this.oauthService.getAccessToken();
  }

  public signout(): void {
    this.oauthService.logOut();
  }
}
