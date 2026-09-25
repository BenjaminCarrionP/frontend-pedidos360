import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { consumeReturnUrl } from '../../core/guards';

/**
 * Redirect URI (/callback). Cuando se llega aquí, el inicializador de la librería OIDC ya validó
 * el "state", canjeó el authorization code usando el code_verifier de PKCE y validó el ID token.
 */
@Component({
  selector: 'app-callback',
  template: `<p class="muted" style="text-align:center;padding:48px">Procesando inicio de sesión…</p>`,
})
export class CallbackPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      if (!this.auth.ready()) return;
      this.router.navigateByUrl(this.auth.isLoggedIn() ? consumeReturnUrl() : '/login', { replaceUrl: true });
    });
  }
}
