import { Injectable, isDevMode } from '@angular/core';
import { StringNullableChain } from 'lodash';

export interface AppConfig {
  iam_endpoint: string;
  client_id: string;
  require_https: boolean;
  api_endpoint: string;
  product: string;
  ignore_auth?: boolean;
  default_client?: string;
  ec_hostname?: string;
  analytics_url?: string;
  analytics_only?: boolean;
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
      const baseElement = document.getElementsByTagName('base')[0];

      fetch(
        baseElement.href +
          (baseElement.href.endsWith('/') ? '' : '/') +
          `appsettings${isDevMode() ? '.development' : ''}.json`,
        {
          method: 'GET',
        }
      ).then((data) => {
        data.json().then((json) => {
          this.appConfig = json as AppConfig;
          res(json);
        });
      });
    });
  }
}
