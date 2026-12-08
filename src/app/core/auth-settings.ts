import { environment } from '../../environments/environment';

/**
 * Datos del IDaaS. En la nube es Amazon Cognito (environment.ts lo genera deploy/aws/05-frontend.sh); en la
 * demo local (ng build --configuration local) es Keycloak en Docker, que publica el mismo tipo de tokens:
 * Authorization Code + PKCE, access token JWT con "cognito:groups", "scope", "client_id" y "token_use".
 */
export interface AuthSettings {
  region: string;
  userPoolId: string;
  clientId: string;
  /** Dominio del login administrado de Cognito (Hosted UI). */
  domain: string;
  scope: string;
  /** Issuer OIDC explícito (Keycloak). Si falta, se arma el de Cognito con region y userPoolId. */
  issuer?: string;
  /** Nombre del IDaaS que se muestra en pantalla. */
  providerName?: string;
}

export const AUTH: AuthSettings = environment.auth;

export const IS_COGNITO = !AUTH.issuer;

export const AUTH_ISSUER =
  AUTH.issuer ?? `https://cognito-idp.${AUTH.region}.amazonaws.com/${AUTH.userPoolId}`;

export const AUTH_PROVIDER_NAME = AUTH.providerName ?? 'Amazon Cognito';
