import { Injectable, isDevMode } from '@angular/core';

export interface AppConfig {
  iam_endpoint: string;
  client_id: string;
  require_https: boolean;
  api_endpoint: string;
  ignore_auth?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AppConfigService {
  private appConfig: AppConfig;

  public get config(): AppConfig {
    return this.appConfig;
  }

  public loadAppConfig(): Promise<unknown> {
    return new Promise((res, _) => {
      fetch(`/appsettings${isDevMode() ? '.development' : ''}.json`, { method: 'GET' }).then(
        (data) => {
          data.json().then((json) => {
            this.appConfig = json as AppConfig;
            res(json);
          });
        }
      );
    });
  }
}
