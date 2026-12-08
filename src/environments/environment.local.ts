// Demo local completa (ms-pedidos360-bff/deploy/local/levantar.sh): todo corre en Docker en este PC.
//   IDaaS       → Keycloak, realm "pedidos360" en http://localhost:8180 (equivalente al User Pool de Cognito)
//   API Manager → Kong en http://localhost:8000 (valida el JWT antes de llegar al BFF, como el API Gateway)
export const environment = {
  production: true,
  auth: {
    region: 'local',
    userPoolId: 'pedidos360',
    clientId: 'pedidos360-spa',
    domain: 'http://localhost:8180/realms/pedidos360',
    scope: 'openid email profile pedidos360/pedidos.read pedidos360/pedidos.write',
    issuer: 'http://localhost:8180/realms/pedidos360',
    providerName: 'Keycloak (IDaaS local)',
  },
  api: {
    baseUrl: 'http://localhost:8000',
  },
};
