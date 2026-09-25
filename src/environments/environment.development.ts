// Configuración para desarrollo local (ng serve). El BFF corre en http://localhost:8080.
// Los valores de Cognito los entrega ms-pedidos360-bff/deploy/aws/01-cognito.sh.
export const environment = {
  production: false,
  auth: {
    region: 'us-east-1',
    /** ID del User Pool de Amazon Cognito. */
    userPoolId: 'us-east-1_10oYY8CTO',
    /** App client público (sin secreto) de la SPA. */
    clientId: '3t066985cc3p5gevhgdfhshnr2',
    /** Dominio del login administrado (Hosted UI) de Cognito. */
    domain: 'https://pedidos360-777783637259.auth.us-east-1.amazoncognito.com',
    /** openid/email/profile + scopes del resource server de la API. */
    scope: 'openid email profile pedidos360/pedidos.read pedidos360/pedidos.write',
  },
  api: {
    baseUrl: 'http://localhost:8080',
  },
};
