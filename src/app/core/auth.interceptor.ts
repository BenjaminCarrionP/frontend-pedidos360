import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { catchError, switchMap, take, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

const withBearer = (req: HttpRequest<unknown>, token: string) =>
  token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

/**
 * Adjunta "Authorization: Bearer <access_token>" SOLO a las llamadas hacia la API de Pedidos360
 * (API Gateway o BFF). Nunca envía el token a otros dominios.
 * Si la API responde 401 (token vencido o revocado), renueva el token una vez con el
 * refresh token y reintenta la llamada.
 */
export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(`${environment.api.baseUrl}/api/`)) {
    return next(req);
  }
  const oidc = inject(OidcSecurityService);

  return oidc.getAccessToken().pipe(
    take(1),
    switchMap((token) => next(withBearer(req, token))),
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }
      return oidc.forceRefreshSession().pipe(
        switchMap((result) =>
          result?.isAuthenticated ? next(withBearer(req, result.accessToken)) : throwError(() => error),
        ),
        catchError(() => throwError(() => error)),
      );
    }),
  );
};
