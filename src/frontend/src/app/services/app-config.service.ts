import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface AppConfig {
  aim_endpoint: string;
  client_id: string;
  require_https: boolean;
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

  constructor(private http: HttpClient) {}

  public loadAppConfig() {
    console.log('config first');

    return new Promise((res, rej) => {
      fetch('/appsettings.json', { method: 'GET' }).then((data) => {
        data.json().then((json) => {
          this.appConfig = json as AppConfig;
          res(json);
        });
      });
    });
  }
}
