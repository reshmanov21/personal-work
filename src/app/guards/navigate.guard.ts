import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NavigateGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
      const requestedRoute = sessionStorage.getItem('requested_route');

      // console.log('*********requestedRoute --->', requestedRoute)
  
      if (requestedRoute) {
        // sessionStorage.removeItem('requested_route'); // Remove requested_route from sessionStorage
        return this.router.parseUrl(requestedRoute); // Redirect to the requested route
      } else {
        // Redirect to dashboard if requested_route is null
        return this.router.parseUrl('/access-denied');
      }
  }
  
}
