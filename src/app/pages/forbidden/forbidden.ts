import { Component, inject } from '@angular/core';
import { AUTH_PROVIDER_NAME } from '../../core/auth-settings';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink],
  template: `
    <div class="card empty">
      <h1>403 · Acceso denegado</h1>
      @if (auth.roles().length === 0) {
        <p>Tu usuario inició sesión correctamente, pero no tiene un rol asignado en Pedidos360
          (Cliente, Operador o Administrador). Pide a un administrador que te agregue a un grupo en {{ provider }}.</p>
      } @else {
        <p>Tu rol ({{ auth.roles().join(', ') }}) no permite ver esta sección.</p>
      }
      <div class="actions" style="justify-content:center">
        <a class="btn btn-ghost" routerLink="/profile">Ver mi sesión y token</a>
        @if (auth.roles().length > 0) {
          <a class="btn" routerLink="/dashboard">Volver al dashboard</a>
        }
      </div>
    </div>
  `,
})
export class ForbiddenPage {
  protected readonly provider = AUTH_PROVIDER_NAME;
  protected readonly auth = inject(AuthService);
}
