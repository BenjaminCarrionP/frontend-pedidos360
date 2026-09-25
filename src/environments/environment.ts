// Generado por ms-pedidos360-bff/deploy/aws/05-frontend.sh (valores del despliegue en AWS).
// Angular llama al API Gateway, nunca directo al BFF.
export const environment = {
  production: true,
  auth: {
    region: 'us-east-1',
    userPoolId: 'us-east-1_10oYY8CTO',
    clientId: '3t066985cc3p5gevhgdfhshnr2',
    domain: 'https://pedidos360-777783637259.auth.us-east-1.amazoncognito.com',
    scope: 'openid email profile pedidos360/pedidos.read pedidos360/pedidos.write',
  },
  api: {
    baseUrl: 'https://zevsmvai05.execute-api.us-east-1.amazonaws.com',
  },
};
