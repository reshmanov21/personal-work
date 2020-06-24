import { Injectable } from '@angular/core';

export interface AppConfig {
  api_endpoint: string;
}

@Injectable({
  providedIn: 'root',
})
export class AppConfigService {
  private appConfig: AppConfig;

  public get config(): AppConfig {
    return this.appConfig;
  }

  public loadAppConfig() {
    return new Promise((res, _) => {
      fetch('/appsettings.json', { method: 'GET' }).then((data) => {
        data.json().then((json) => {
          this.appConfig = json as AppConfig;
          res(json);
        });
      });
    });
  }
}
