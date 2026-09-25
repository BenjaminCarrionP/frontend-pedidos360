// Configuración de producción (ng build). Angular llama al API Gateway, nunca directo al BFF.
export const environment = {
  production: true,
  auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_XXXXXXXXX',
    clientId: 'xxxxxxxxxxxxxxxxxxxxxxxxxx',
    domain: 'https://pedidos360-000000000000.auth.us-east-1.amazoncognito.com',
    scope: 'openid email profile pedidos360/pedidos.read pedidos360/pedidos.write',
  },
  api: {
    /** URL de invocación del API Gateway (HTTP API), sin "/" final. */
    baseUrl: 'https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com',
  },
};
