import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import localeEsCl from '@angular/common/locales/es-CL';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAuth, withAppInitializerAuthCheck } from 'angular-auth-oidc-client';

import { routes } from './app.routes';
import { oidcConfig } from './core/auth.config';
import { authTokenInterceptor } from './core/auth.interceptor';

registerLocaleData(localeEsCl);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: 'es-CL' },
    // OIDC contra Cognito. withAppInitializerAuthCheck procesa el callback (?code=...&state=...)
    // antes de que arranque el router: valida state, canjea el code con el code_verifier (PKCE)
    // y valida el ID token (firma, issuer, audience, nonce).
    provideAuth({ config: oidcConfig() }, withAppInitializerAuthCheck()),
    provideHttpClient(withFetch(), withInterceptors([authTokenInterceptor])),
  ],
};
