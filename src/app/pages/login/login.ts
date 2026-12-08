import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AUTH_PROVIDER_NAME } from '../../core/auth-settings';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <section class="login">
      <div class="login-card">
        <span class="brand-mark">P</span>
        <h1>Pedidos360</h1>
        <p class="subtitle">Gestión de pedidos y catálogo para clientes, operadores y administradores.</p>

        <button class="btn btn-lg" type="button" (click)="auth.login()" [disabled]="!auth.ready()">
          Iniciar sesión
        </button>
        <button class="btn btn-ghost" type="button" (click)="auth.signup()" [disabled]="!auth.ready()">
          Crear una cuenta
        </button>

        <p class="muted small">
          Autenticación con {{ provider }} mediante OAuth 2.0 / OpenID Connect
          (Authorization Code + PKCE). Las cuentas nuevas quedan con el rol Cliente.
        </p>
      </div>
    </section>
  `,
  styles: `
    .login { min-height: calc(100vh - 120px); display: grid; place-items: center; }
    .login-card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
      padding: 40px; max-width: 420px; width: 100%; text-align: center;
      display: flex; flex-direction: column; align-items: center; gap: 12px;
    }
    .login-card .btn { width: 100%; }
    .brand-mark {
      display: grid; place-items: center; width: 56px; height: 56px; border-radius: 14px;
      background: var(--primary); color: #fff; font-weight: 700; font-size: 26px;
    }
    .subtitle { margin: 0 0 12px; }
  `,
})
export class LoginPage {
  protected readonly auth = inject(AuthService);
  protected readonly provider = AUTH_PROVIDER_NAME;
  private readonly router = inject(Router);

  constructor() {
    // Si ya hay sesión, no tiene sentido mostrar el login.
    effect(() => {
      if (this.auth.ready() && this.auth.isLoggedIn()) {
        this.router.navigateByUrl('/dashboard');
      }
    });
  }
}
