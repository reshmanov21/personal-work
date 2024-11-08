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
        console.log("In BlockAnalyticsGuard");
        const queryParams = next.queryParams;
        console.log("Query Params: ", queryParams);
        this.router.navigate(['/analytics-dashboard'], {
          queryParams,
          queryParamsHandling: 'preserve',
        });
        return false;
    }

    return true;
  }
}
