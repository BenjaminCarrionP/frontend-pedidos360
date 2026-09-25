# frontend-pedidos360

Frontend Angular 21 de **Pedidos360** (DSY1107 · Desarrollo Cloud Native I). Inicia sesión con
**Amazon Cognito** mediante OAuth 2.0 / OpenID Connect (**Authorization Code + PKCE**), lee el rol y los
scopes desde el access token y consume la API a través del **API Gateway**.

## Seguridad en el frontend

| Pieza | Archivo | Qué hace |
|---|---|---|
| Cliente OIDC | `core/auth.config.ts` | `responseType: 'code'` (PKCE, state y nonce automáticos), cliente público sin secreto, renovación con refresh token 60 s antes de vencer |
| Callback | `app.config.ts` + `pages/callback` | `withAppInitializerAuthCheck()` valida el `state`, canjea el code con el `code_verifier` y valida el ID token |
| Sesión y claims | `core/auth.service.ts` | Roles desde `cognito:groups` y scopes desde `scope` del access token; login, registro y logout (endpoint `/logout` de Cognito) |
| Interceptor | `core/auth.interceptor.ts` | Adjunta `Authorization: Bearer <access token>` solo a `{api}/api/*`; ante un 401 renueva el token una vez y reintenta |
| Guards | `core/guards.ts` | `authGuard` exige sesión (si no hay, inicia el login y luego vuelve a la ruta pedida); `roleGuard` revisa el grupo |

## Pantallas por rol

| Ruta | Roles | Contenido |
|---|---|---|
| `/login` | Público | Iniciar sesión / Crear cuenta (las cuentas nuevas quedan como Cliente) |
| `/dashboard` | Todos | Resumen distinto por rol |
| `/orders` | Todos | Cliente: sus pedidos, crear y cancelar. Operador/Admin: todos, cambio de estado, filtro |
| `/catalog` | Operador, Admin | Operador: ajustar stock. Admin: además crear, editar y eliminar productos |
| `/profile` | Con sesión | Claims del access token e ID token, renovar token, copiar token, `/api/me` del BFF |
| `/forbidden` | Con sesión | 403 cuando el rol no alcanza |

## Configuración

`src/environments/environment.development.ts` (ng serve) y `environment.ts` (build de producción,
generado por `ms-pedidos360-bff/deploy/aws/05-frontend.sh` con los valores reales):

```ts
auth: { region, userPoolId, clientId, domain, scope }
api:  { baseUrl }   // local: http://localhost:8080 (BFF) · nube: URL del API Gateway
```

## Ejecutar

Requiere Node.js 22.12+ o 24.

```bash
npm install
npm start          # http://localhost:4200
npm run build      # dist/frontend-pedidos360/browser
```

En la nube se sirve desde S3 privado detrás de CloudFront (HTTPS), con fallback a `index.html` para
las rutas de la SPA.
