import { Injectable } from '@angular/core';
import { AppConfigService } from './app-config.service';
import { OAuthService, AuthConfig } from 'angular-oauth2-oidc';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, ReplaySubject } from 'rxjs';
import { Permissions,
  ClientsEntity,
  AccountsEntity,
  ComponentsEntity,
  RolesEntity } from '../models/permissions';
import { local } from 'd3';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  readonly ANALYTICS_DASHBOARD_LOGIN_PATH = '/login';
  readonly ANALYTICS_DASHBOARD_LOGOUT_PATH = '/oauth/logout';

  private readonly _rolesSet = new ReplaySubject<void>(1);

  private _selectedClientId: string;
  private _selectedAccountId: string;

  public readonly rolesSet = this._rolesSet.asObservable();
  public _roles: { [role: string]: true } = {}; //Deprecated
  public superRole = '';
  public _permissions: Permissions = <Permissions>({clients: []});
  private _isLoggedIn = false;
  private _isAuthorized = false;
  private _isAgent = false;
  private allowedRoles: string[] = ['admin', 'viewer', 'developer', 'supervisor', 'agent'];

  public username: string;
  public userId: string;
  public isManager = false;

  private _onlyAnalyticsDashboard = false;

  constructor(
    public config: AppConfigService,
    private oauthService: OAuthService,
    private router: Router
  ) {
    // Checking how application is loaded
    if (window.self !== window.top) {
      console.log("This page is inside an iframe.");
      let parentURL = null;
      try {
        parentURL = window.top?.location.href;
      } catch (e) {
        console.log(
          "Unable to access parent URL due to cross-origin restrictions.",
          e
        );
        parentURL = document.referrer;
      }
      console.log("Parent URL: " + parentURL);
      this._onlyAnalyticsDashboard = true;
    } else {
      console.log("This page is not inside an iframe.");
      this._onlyAnalyticsDashboard = false;
    }
  }

  public get onlyAnalyticsDashboard() {
    return this._onlyAnalyticsDashboard;
  }

  public get isLoggedIn() {
    return this._isLoggedIn;
  }
  public get isAuthorized() {
    return this._isAuthorized;
  }
  public get isAgent() {
    return this.superRole=='agent';
  }
  public get permissions() {
    return this._permissions;
  }
  public get selectedClient() {
    return this._permissions.clients.find(c => c.clientId == this.selectedClientId);
  }
  public get selectedAccount() {
    return this.selectedClient.accounts.find(a => a.accountId == this.selectedAccountId);
  }
  public get selectedClientId() {
    return this._selectedClientId;
  }
  public get selectedAccountId() {
    return this._selectedAccountId;
  }
  public get roles(): RolesEntity {

    return (this.permissions.clients
        .find(c => c.clientId == this.selectedClientId).accounts
        .find(a => a.accountId == this.selectedAccountId).roles)
  }

  public getUserName() : string {
    return this.username;
  }
  public hasClientId(id: string): Boolean {
    return this.permissions.clients.find(c => c.clientId == id) ? true : false;
  }

  public hasAccountId(id: string): Boolean {
    return this.selectedClient?.accounts.find(a => a.accountId == id) ? true : false;
  }

  public getClientName(): string {
    if (this.hasClientId(this.selectedClientId))
      return this.permissions.clients.find(c => c.clientId == this.selectedClientId).clientDisplayName;
    else
      return this.selectedClientId;
  }

  public set selectedClientId(id: string) {
    // console.log('setting client id to', id)
    if (this.permissions.clients.find(c => c.clientId == id)) {
      this._selectedClientId = id;
      // console.log('selectedClient set to', this.selectedClientId)
    }
    if (!this.selectedAccount || !this.selectedClient.accounts.includes(this.selectedAccount)){
      this.selectedAccountId = this.selectedClient.accounts[0].accountId
    }
    this.updateAuthorization();
  }

  public set selectedAccountId(id: string) {
    if (this._selectedClientId){
      if (this.permissions.clients
        .find(c => c.clientId == this._selectedClientId).accounts
        .find(a => a.accountId == id)) {
        this._selectedAccountId = id;
        // console.log('selectedAccount set to', this.selectedAccountId)
      }
    }
    this.updateAuthorization();
    this._rolesSet.next();
  }


  public startup(): Promise<void> {
    // console.log("url test", window.location.href)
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

      // console.log('**** Location -->', window.location.href);

      localStorage.setItem('requested_route', window.location.href);

      const authCodeFlowConfig: AuthConfig = {
        // Url of the Identity Provider
        issuer: issuerUrl,

        // URL of the SPA to redirect the user to after login
        redirectUri: window.location.origin + '/',
        // redirectUri: window.location.href,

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

        preserveRequestedRoute: true
        // Not recommented:
        // disablePKCI: true,
      };

      this.oauthService.configure(authCodeFlowConfig);

      this.oauthService.events.subscribe((event) => {
        // refresh tokens will cause a `token_received` event, need to check if state is set too
        // this state is the redirect url back from keycloak
        if (event.type === 'token_received') {
          let clients: any = {};

          this.permissions.clients.forEach((value) => {
            clients[value.clientId] = clients.clientDisplayName;
          });

          this.updateTokenData(clients);
        }
      });

      return this.oauthService
        .loadDiscoveryDocument()
        .then(() => this.oauthService.tryLogin())
        .then(() => {
          if (!this.oauthService.hasValidIdToken() || !this.oauthService.hasValidAccessToken()) {
            // console.log("router URL:",this.router.url)
            const request_uri = window.location.pathname + window.location.search;
            const additionalState = (request_uri !== '/' ? request_uri : undefined);
            // if (additionalState) {
            //   console.log('saving requested url: ', additionalState);
            // }
            // this.oauthService.initLoginFlow(this.router.url);
            this.oauthService.initLoginFlow(additionalState);
          } else {
            if (this.oauthService.state) {
              this.router.navigateByUrl(decodeURIComponent(this.oauthService.state));
            }

            this.userId =
                (this.oauthService.getIdentityClaims() as any)?.sub ?? 'Logged out';

            if (this.config.config.ec_hostname) {
              fetch(this.config.config.ec_hostname + '/v1/users/' + this.userId)
                  .then((value) => {
                    return value.json();
                  })
                  .then((json) => {
                    let clients: any = {};

                    json.clients.forEach((entries) => {
                      clients[entries.clientId] = entries.clientDisplayName;
                    });

                    this.updateTokenData(clients);
                    this.oauthService.setupAutomaticSilentRefresh();
                    res();
                  }).catch((error)=>{
                    this.updateTokenData({});

                    this.oauthService.setupAutomaticSilentRefresh();
                    res();
                  });
            } else {
              this.updateTokenData({});

              this.oauthService.setupAutomaticSilentRefresh();
              res();
            }
          }
        })
        .catch((reason) => rej(reason));
    });
  }

  public getAccessToken(): string {
    return this.oauthService.getAccessToken();
  }

  public signout(): void {
    this.supersetSignout();

    setTimeout(
      this.oauthService.logOut.bind(this.oauthService), 100
    );
  }

  public supersetSignout() {
    const logoutUrl = `${this.getAnalyticsUrl()}${this.ANALYTICS_DASHBOARD_LOGOUT_PATH}`;
    const iframeElement = document.createElement('iframe');
    iframeElement.src = logoutUrl;
    iframeElement.style.visibility = 'hidden';
    document.querySelector('body').appendChild(iframeElement);
  }

  public updateAuthorization(): void {
    this._isAuthorized = this.allowedRoles.some((roleName: string) => this.roles[roleName]);
    this.superRole = (this.allowedRoles.filter(ar => this.roles[ar]))[0];
    //this.superRole = 'agent';

  }

  private updateTokenData(ecClients: any): void {
    // grab the roles: [] array on the root of the access token.
    const roles: string[] =
      JSON.parse(atob(this.oauthService.getAccessToken().split('.')[1])).groups ?? [];

    this._roles = {};

    roles.forEach((role) => {
      this._roles[role] = true;
    });

    // this._roles = {'client:butterfly::account:butterfly::product:insights::role:agent' : true}

    const re = new RegExp(`^\\s*client\\s*:\\s*(?<clientId>.*?)\\s*::\\s*account\\s*:\\s*(?<accountId>.*?)\\s*::\\s*product\\s*:\\s*(?<productId>${this.config.config.product})(\\s*::\\s*component\\s*:\\s*(?<componentId>.*?))?\\s*::\\s*role\\s*:\\s*(?<roleId>.*?)\\s*$`)
    // Populate clients
    Object.keys(this._roles).forEach((role) => {
      if (re.test(role)) {
        let {groups: {clientId, accountId, productId, componentId, roleId}} = re.exec(role);
        //const shouldAdd: boolean = (Object.keys(ecClients).length > 0 && ecClients[clientId]) || Object.keys(ecClients).length === 0;

        if (!(this.permissions.clients.find(c => c.clientId == clientId))){
          //if (shouldAdd)
            this.permissions.clients.push(<ClientsEntity>({clientId: clientId, clientDisplayName: clientId, accounts: []}));
        }

        let client = this.permissions.clients.find(c => c.clientId == clientId)
        if (client) {
          if (!(client.accounts.find(a => a.accountId == accountId))) {
            client.accounts.push(<AccountsEntity> ({accountId: accountId, roles: {}, components: []}))
          }
          let account = client.accounts.find(a => a.accountId == accountId);
          if (!componentId) {
            account.roles = <RolesEntity> ({...account.roles, [roleId]: true})
          } else {
            if (!(account.components.find(c => c.componentId == componentId))) {
              account.components.push(<ComponentsEntity> ({componentId: componentId, roles: <RolesEntity> ({[roleId]: true})}))
            }
            let component = account.components.find(c => (c.componentId == componentId));
            component.roles = <RolesEntity> ({...component.roles, [roleId]: true})
          }
          if (client.clientId in ecClients) {
            client.clientDisplayName = ecClients[client.clientId];
          }
        }
      }
    });

    // if (!this.selectedClientId) {
    //   if (this.config.config.default_client && this.hasClientId(this.config.config.default_client)) {
    //     this.selectedClientId = this.config.config.default_client;
    //   } else {
    //     this.selectedClientId = this.permissions.clients[0].clientId;
    //   }
    // }

    this.username =
    (this.oauthService.getIdentityClaims() as any)?.preferred_username ?? 'Logged out';

    this._isLoggedIn = true;
    //this.updateAuthorization();

    //this._rolesSet.next();
  }

  public getAnalyticsUrl() {
      // Getting environment
      let analyticsUrl = this.config.config.analytics_url;
      if (analyticsUrl) {
        analyticsUrl = analyticsUrl.replace("{clientId}", this.selectedClientId);
        return analyticsUrl;
      }
      return null;
    }
}
