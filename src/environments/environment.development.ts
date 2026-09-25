// Configuración para desarrollo local (ng serve). El BFF corre en http://localhost:8080.
// Los valores de Cognito los entrega el script ms-pedidos360-bff/deploy/cognito/setup-cognito.sh.
export const environment = {
  production: false,
  auth: {
    region: 'us-east-1',
    /** ID del User Pool de Amazon Cognito. */
    userPoolId: 'us-east-1_XXXXXXXXX',
    /** App client público (sin secreto) de la SPA. */
    clientId: 'xxxxxxxxxxxxxxxxxxxxxxxxxx',
    /** Dominio del login administrado (Hosted UI) de Cognito. */
    domain: 'https://pedidos360-000000000000.auth.us-east-1.amazoncognito.com',
    /** openid/email/profile + scopes del resource server de la API. */
    scope: 'openid email profile pedidos360/pedidos.read pedidos360/pedidos.write',
  },
  api: {
    baseUrl: 'http://localhost:8080',
  },
};
