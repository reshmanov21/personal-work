import { Injectable } from '@angular/core';
import { AppConfigService } from './app-config.service';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';
import { Router } from '@angular/router';
import { Subject, ReplaySubject } from 'rxjs';
import { Permissions,
  ClientsEntity,
  AccountsEntity,
  ComponentsEntity,
  RolesEntity } from '../models/permissions';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _rolesSet = new ReplaySubject<void>(1);

  private _pickedClientId: string;
  private _pickedAccountId: string;

  public readonly rolesSet = this._rolesSet.asObservable();
  public _roles: { [role: string]: true } = {}; //Deprecated
  public permissions: Permissions = <Permissions>({clients: []});

  public username: string;
  public isManager = false;

  constructor(
    private config: AppConfigService,
    private oauthService: OAuthService,
    private router: Router
  ) {}

  public get pickedClientId() {
    return this._pickedClientId;
  }
  public get pickedAccountId() {
    return this._pickedAccountId;
  }
  public set pickedClientId(id: string) {
    if (this.permissions.clients.find(c => c.clientId == id)) {
      this._pickedClientId = id;
    }
  }
  public set pickedAccountId(id: string) {
    if (this._pickedClientId){
      if (this.permissions.clients
        .find(c => c.clientId == this._pickedClientId).accounts
        .find(a => a.accountId == id)) {
        this._pickedAccountId = id;
      }
    }
  }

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
        scope: 'openid offline_access profile email groups',

        showDebugInformation: true,

        silentRefreshTimeout: 0.9,

        // Not recommented:
        // disablePKCI: true,
      };

      this.oauthService.configure(authCodeFlowConfig);

      this.oauthService.events.subscribe((event) => {
        // refresh tokens will cause a `token_received` event, need to check if state is set too
        // this state is the redirect url back from keycloak
        if (event.type === 'token_received') {
          this.updateTokenData();
        }
      });

      return this.oauthService
        .loadDiscoveryDocument()
        .then(() => this.oauthService.tryLogin())
        .then(() => {
          if (!this.oauthService.hasValidIdToken() || !this.oauthService.hasValidAccessToken()) {
            this.oauthService.initLoginFlow(this.router.url);
          } else {
            if (this.oauthService.state) {
              this.router.navigateByUrl(decodeURIComponent(this.oauthService.state));
            }

            this.updateTokenData();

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

  private updateTokenData(): void {
    // grab the roles: [] array on the root of the access token.
    const roles: string[] =
      JSON.parse(atob(this.oauthService.getAccessToken().split('.')[1])).groups ?? [];

    this._roles = {};

    roles.filter((role) => role.includes("product:cca")).forEach((role) => {
      // REMOVE PLEASE REMOVE PLEASE ONCE OKTA IS UPDATED==================================================
      if (role == "acme::account:acme::product:cca::role:viewer"){
        role = "client:acme::account:acme::product:cca::role:viewer"
      }
      if (role == "acme::account:acme::product:cca::role:admin"){
        role = "client:acme::account:acme::product:cca::role:admin"
      }
      //END SECTION TO BE REMOVED
      this._roles[role] = true;
    });


    //Populate clients
    Object.keys(this._roles).forEach((role) => {
      if (/^client:.*?::account:.*?:product:.*?(::component:.*?)?::role:.*?$/.test(role)) {
        let clientId = /^client:(.*?):/.exec(role)[1];
        let accountId = /::account:(.*?):/.exec(role)[1];
        let productId = /::product:(.*?):/.exec(role)[1];
        let componentRegex = /::component:(.*?):/.exec(role)
        let componentId = componentRegex ? componentRegex[1] : null;
        let roleId = /::role:(.*?$)/.exec(role)[1];

        if (!(this.permissions.clients.find(c => c.clientId == clientId))){
          this.permissions.clients.push(<ClientsEntity>({clientId: clientId, accounts: []}))
        }
        let client = this.permissions.clients.find(c => c.clientId == clientId)
        if (!(client.accounts.find(a => a.accountId == accountId))){
          client.accounts.push(<AccountsEntity>({accountId: accountId, roles: {}, components: []}))
        }
        let account = client.accounts.find(a => a.accountId == accountId);
        if (!componentId){
          account.roles = <RolesEntity>({...account.roles, [roleId]: true})
        } else {
          if (!(account.components.find(c => c.componentId == componentId))){
            account.components.push(<ComponentsEntity>({componentId: componentId, roles: <RolesEntity>({[roleId]: true})}))
          }
          let component = account.components.find(c => (c.componentId == componentId));
          component.roles = <RolesEntity>({...component.roles, [roleId]: true})
        }
      }
    })

    if (!this.pickedClientId) { this.pickedClientId = this.permissions.clients[0].clientId };
    if (!this.pickedAccountId) { this.pickedAccountId = this.permissions.clients[0].accounts[0].accountId };

    this.isManager = roles.some((x) => x === 'acme::account:acme::product:cca::role:admin');

    this.username =
    (this.oauthService.getIdentityClaims() as any)?.preferred_username ?? 'Logged out';

    this._rolesSet.next();
  }

  public get roles(): RolesEntity {

    return (this.permissions.clients
      .find(c => c.clientId == this.pickedClientId).accounts
      .find(a => a.accountId == this.pickedAccountId).roles)
  }
}
