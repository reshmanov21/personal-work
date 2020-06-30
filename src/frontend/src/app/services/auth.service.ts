import { Injectable } from '@angular/core';
import { AppConfigService } from './app-config.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router, ActivatedRoute } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public get accessToken(): string {
    return localStorage.getItem('access_token');
  }

  constructor(
    private http: HttpClient,
    private config: AppConfigService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  public async login(username: string, password: string): Promise<void> {
    if (this.hasValidAccessToken()) {
      return;
    }

    const token = await this.http
      .post<{ access_token: string }>('local_keycloak_login', undefined, {
        headers: {
          Authorization: 'Basic ' + btoa(`${username}:${password}`),
        },
      })
      .toPromise();

    console.log('token got', token, 'access_token', token.access_token);

    localStorage.setItem('access_token', token.access_token.toString());
  }

  public signout(): void {
    localStorage.removeItem('access_token');
    this.router.navigate(['/login']);
  }

  public hasValidAccessToken(): boolean {
    return !!localStorage.getItem('access_token');
  }
}
