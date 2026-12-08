import { LogLevel, OpenIdConfiguration } from 'angular-auth-oidc-client';
import { environment } from '../../environments/environment';
import { AUTH_ISSUER } from './auth-settings';

export const API_SCOPE_READ = 'pedidos360/pedidos.read';
export const API_SCOPE_WRITE = 'pedidos360/pedidos.write';

/** Emisor de los tokens: el User Pool de Cognito o, en la demo local, el realm de Keycloak. */
export const COGNITO_ISSUER = AUTH_ISSUER;

/**
 * Cliente OIDC de la SPA contra Amazon Cognito.
 * Flujo OAuth 2.0 Authorization Code con PKCE (responseType "code"): la librería genera
 * code_verifier/code_challenge, state y nonce, y los valida al volver del login.
 * Sin client secret: una SPA es un cliente público.
 */
export function oidcConfig(): OpenIdConfiguration {
  const origin = window.location.origin;
  return {
    authority: COGNITO_ISSUER,
    clientId: environment.auth.clientId,
    responseType: 'code',
    scope: environment.auth.scope,
    redirectUrl: `${origin}/callback`,
    postLogoutRedirectUri: `${origin}/login`,
    // Renovación del access token con refresh token antes de que expire.
    silentRenew: true,
    useRefreshToken: true,
    renewTimeBeforeTokenExpiresInSeconds: 60,
    // Cognito no usa el scope offline_access ni devuelve nonce al refrescar.
    disableRefreshTokenOfflineAccessScopeWarning: true,
    ignoreNonceAfterRefresh: true,
    // Cognito no expone userinfo en el discovery estándar de la forma que la librería espera.
    autoUserInfo: false,
    triggerAuthorizationResultEvent: true,
    logLevel: environment.production ? LogLevel.Warn : LogLevel.Debug,
  };
}
