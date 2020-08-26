import { Injectable } from '@angular/core';
import { AppConfigService } from './app-config.service';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';
import { Router } from '@angular/router';
import { Subject, ReplaySubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _flagsSet = new ReplaySubject<void>(1);
  public readonly flagsSet = this._flagsSet.asObservable();
  public readonly flags: { [flag: string]: true } = {};

  public username: string;
  public isManager = false;

  constructor(
    private config: AppConfigService,
    private oauthService: OAuthService,
    private router: Router
  ) {}

  public startup(): Promise<void> {
    return new Promise((res, rej) => {
      if (this.config.config.ignore_auth) {
        res();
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

      this.oauthService.events.subscribe((event) => {
        // refresh tokens will cause a `token_received` event, need to check if state is set too
        // this state is the redirect url back from keycloak
        if (event.type === 'token_received' && this.oauthService.state) {
          this.router.navigateByUrl(decodeURIComponent(this.oauthService.state));
        }
      });

      return this.oauthService
        .loadDiscoveryDocument()
        .then(() => this.oauthService.tryLogin())
        .then(() => {
          if (!this.oauthService.hasValidIdToken() || !this.oauthService.hasValidAccessToken()) {
            this.oauthService.initLoginFlow(this.router.url);
          } else {
            // grab the roles: [] array on the root of the access token.
            const roles: string[] =
              JSON.parse(atob(this.oauthService.getAccessToken().split('.')[1])).roles ?? [];

            roles
              .filter((x) => x.startsWith('flags.'))
              .forEach((flag) => {
                this.flags[flag.substring('flags.'.length)] = true;
              });

            this._flagsSet.next();

            this.isManager = roles.some((x) => x === 'manager');

            this.username =
              (this.oauthService.getIdentityClaims() as any)?.preferred_username ?? 'Logged out';

            this.oauthService.setupAutomaticSilentRefresh();
            res();
          }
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
