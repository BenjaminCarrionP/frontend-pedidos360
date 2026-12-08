import { DatePipe, JsonPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { NotifyService } from '../../core/notify.service';

/**
 * "Mi sesión": muestra cómo la aplicación lee roles y scopes desde los claims del access token,
 * permite renovarlo con el refresh token y compara con lo que entiende el BFF (/api/me).
 */
import { AUTH_PROVIDER_NAME } from '../../core/auth-settings';
@Component({
  selector: 'app-profile',
  imports: [DatePipe, JsonPipe],
  templateUrl: './profile.html',
  styles: `.small-value { font-size: 18px; }`,
})
export class ProfilePage {
  private readonly api = inject(ApiService);
  private readonly notify = inject(NotifyService);
  protected readonly auth = inject(AuthService);
  protected readonly provider = AUTH_PROVIDER_NAME;

  protected readonly bffView = signal<Record<string, unknown> | null>(null);
  protected readonly expiresAt = computed(() => {
    const exp = this.auth.claims()?.exp;
    return exp ? new Date(exp * 1000) : null;
  });

  refresh(): void {
    this.auth.renewTokens().subscribe({
      next: () => this.notify.ok('Tokens renovados con el refresh token'),
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  callMe(): void {
    this.api.me().subscribe({
      next: (me) => this.bffView.set(me),
      error: (e) => this.notify.error(errorMessage(e)),
    });
  }

  async copyToken(): Promise<void> {
    const token = this.auth.accessToken();
    if (!token) return;
    await navigator.clipboard.writeText(token);
    this.notify.ok('Access token copiado (úsalo en Postman como Bearer token)');
  }
}
