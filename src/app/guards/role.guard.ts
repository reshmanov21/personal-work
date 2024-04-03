import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { map, take, takeUntil, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private router: Router, private auth: AuthService) {}

  canActivate(
    next: ActivatedRouteSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.auth.rolesSet.pipe(
      map(() => {
        console.log("next.data before if: ", next.data);
        console.log("auth.roles : ", this.auth.roles);
        for (let i = 0; i < next.data.role.length; i++) {
          if (this.auth.roles[next.data.role[i]] ?? false) {
            console.log("next.data inside if: ", next.data);
            return true;
          }
          
        }
        

        this.router.navigate(['/']);
        return false;
      })
    );
  }
}
