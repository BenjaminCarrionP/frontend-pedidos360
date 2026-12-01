import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards';

const ALL_ROLES = ['CLIENTE', 'OPERADOR', 'ADMINISTRADOR'];

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  // Públicas
  { path: 'login', loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage) },
  // Redirect URI registrada en Cognito: aquí vuelve el usuario después de iniciar sesión.
  {
    path: 'callback',
    loadComponent: () => import('./pages/callback/callback').then((m) => m.CallbackPage),
  },
  // Protegidas: authGuard exige sesión y roleGuard revisa el grupo (rol) del access token.
  {
    path: 'dashboard',
    canActivate: [authGuard, roleGuard],
    data: { roles: ALL_ROLES },
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: 'orders',
    canActivate: [authGuard, roleGuard],
    data: { roles: ALL_ROLES },
    loadComponent: () => import('./pages/orders/orders').then((m) => m.OrdersPage),
  },
  {
    path: 'catalog',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['OPERADOR', 'ADMINISTRADOR'] },
    loadComponent: () => import('./pages/catalog/catalog').then((m) => m.CatalogPage),
  },
  {
    path: 'realtime',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['OPERADOR', 'ADMINISTRADOR'] },
    loadComponent: () => import('./pages/realtime/realtime').then((m) => m.RealtimePage),
  },
  {
    path: 'audit',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMINISTRADOR'] },
    loadComponent: () => import('./pages/audit/audit').then((m) => m.AuditPage),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile').then((m) => m.ProfilePage),
  },
  {
    path: 'forbidden',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/forbidden/forbidden').then((m) => m.ForbiddenPage),
  },
  { path: '**', redirectTo: 'dashboard' },
];
