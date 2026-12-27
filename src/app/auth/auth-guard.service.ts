import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { AuthService } from './auth.service';
import { welcomeUrl } from './auth-config'; // use your file's name

@Injectable({
    providedIn: 'root', // Ensures it's available in the application
})
export class AuthGuard implements CanActivate {

    constructor(
        private authService: AuthService, private router: Router) {
    }

    canActivate(
        route: ActivatedRouteSnapshot,
        state: RouterStateSnapshot,
    ): Observable<boolean | UrlTree> {
        return this.authService.canActivateProtectedRoutes$.pipe(
            tap(allowed => console.log('You tried to go to ' + state.url + ' and this guard said: ' + (allowed ? '"allowed"' : '"not allowed"'))),
            map(allowed => allowed || this.router.parseUrl(welcomeUrl))
        );
    }
}
