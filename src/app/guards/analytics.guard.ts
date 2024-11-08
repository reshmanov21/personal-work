import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  UrlTree,
  Router,
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class BlockAnalyticsGuard implements CanActivate {
  constructor(private router: Router, private auth: AuthService) {}

  canActivate(
    next: ActivatedRouteSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    if (this.auth.onlyAnalyticsDashboard) {
        const queryParams = next.queryParams;
        this.router.navigate(['/analytics-dashboard'], {
          queryParams,
          queryParamsHandling: 'merge',
        });
        return false;
    }

    return true;
  }
}
