import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { catchError, map, of, take } from 'rxjs';
import { AuthService } from './auth.service';
import { Role } from './models';

const RETURN_URL_KEY = 'pedidos360.returnUrl';

/**
 * Guard de autenticación: si no hay sesión válida, guarda la ruta pedida y redirige
 * al login de Cognito. Al volver (/callback) se navega a esa ruta.
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const oidc = inject(OidcSecurityService);
  return oidc.isAuthenticated().pipe(
    take(1),
    map((isAuthenticated) => {
      if (isAuthenticated) return true;
      sessionStorage.setItem(RETURN_URL_KEY, state.url);
      oidc.authorize();
      return false;
    }),
  );
};

/**
 * Guard por rol: lee los grupos de Cognito desde el access token ("cognito:groups").
 * Uso: { canActivate: [authGuard, roleGuard], data: { roles: ['ADMINISTRADOR', 'OPERADOR'] } }
 */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const allowed = (route.data['roles'] as Role[] | undefined) ?? [];

  return auth.ensureClaims().pipe(
    map((claims) => {
      if (!claims) return router.createUrlTree(['/login']);
      return allowed.length === 0 || auth.hasAnyRole(...allowed) ? true : router.createUrlTree(['/forbidden']);
    }),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};

/** Ruta a la que volver después del login (la guardó authGuard). */
export function consumeReturnUrl(): string {
  const url = sessionStorage.getItem(RETURN_URL_KEY) || '/dashboard';
  sessionStorage.removeItem(RETURN_URL_KEY);
  return url;
}

