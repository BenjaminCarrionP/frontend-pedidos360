import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EventTypes, OidcSecurityService, PublicEventsService } from 'angular-auth-oidc-client';
import { filter, map, Observable, of, switchMap, take, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { API_SCOPE_WRITE } from './auth.config';
import { IS_COGNITO } from './auth-settings';
import { decodeJwt } from './jwt';
import { AccessTokenClaims, IdTokenClaims, Role } from './models';

const KNOWN_ROLES: Role[] = ['ADMINISTRADOR', 'OPERADOR', 'CLIENTE'];

/**
 * Estado de autenticación de la aplicación. Los roles y scopes se leen de los claims
 * del access token emitido por Cognito ("cognito:groups" y "scope").
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly oidc = inject(OidcSecurityService);
  private readonly events = inject(PublicEventsService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isLoggedIn = signal(false);
  readonly accessToken = signal<string | null>(null);
  readonly claims = signal<AccessTokenClaims | null>(null);
  readonly idClaims = signal<IdTokenClaims | null>(null);
  /** true cuando ya se procesó el callback de login y se sabe si hay sesión. */
  readonly ready = signal(false);

  readonly displayName = computed(() => {
    const id = this.idClaims();
    return id?.name || id?.email || this.claims()?.username || '';
  });
  readonly email = computed(() => this.idClaims()?.email ?? '');
  readonly roles = computed<Role[]>(() =>
    (this.claims()?.['cognito:groups'] ?? [])
      .map((g) => g.toUpperCase().replace(/^ROLE_/, '') as Role)
      .filter((r) => KNOWN_ROLES.includes(r)),
  );
  readonly scopes = computed(() => (this.claims()?.scope ?? '').split(' ').filter(Boolean));
  readonly mainRole = computed<Role | null>(() => KNOWN_ROLES.find((r) => this.roles().includes(r)) ?? null);
  readonly isStaff = computed(() => this.hasAnyRole('OPERADOR', 'ADMINISTRADOR'));
  readonly canWrite = computed(() => this.scopes().includes(API_SCOPE_WRITE));

  /** Se llama una vez desde el componente raíz (checkAuth ya corrió en el inicializador). */
  init(): void {
    this.oidc.isAuthenticated$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ isAuthenticated }) => {
        this.isLoggedIn.set(isAuthenticated);
        this.ready.set(true);
        if (isAuthenticated) {
          this.refreshFromStorage().subscribe();
        } else {
          this.accessToken.set(null);
          this.claims.set(null);
          this.idClaims.set(null);
        }
      });

    // Cada vez que la librería obtiene tokens nuevos (login o renovación), se actualizan roles y scopes.
    this.events
      .registerForEvents()
      .pipe(
        filter((e) => e.type === EventTypes.NewAuthenticationResult),
        switchMap(() => this.refreshFromStorage()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  /** Redirige al login administrado de Cognito (Authorization Code + PKCE). */
  login(): void {
    this.oidc.authorize();
  }

  /** Igual que login, pero abre directamente la pantalla de registro del User Pool. */
  signup(): void {
    this.oidc.authorize(undefined, {
      // Cognito: /oauth2/authorize → /signup. Keycloak: .../openid-connect/auth → .../openid-connect/registrations.
      urlHandler: (url) =>
        (window.location.href = IS_COGNITO
          ? url.replace('/oauth2/authorize', '/signup')
          : url.replace('/protocol/openid-connect/auth', '/protocol/openid-connect/registrations')),
    });
  }

  /**
   * Cierra la sesión local y la del IDaaS. Cognito no publica end_session_endpoint
   * en su discovery, por eso se usa su endpoint /logout propio.
   */
  logout(): void {
    if (!IS_COGNITO) {
      // Keycloak publica end_session_endpoint: logoff estándar de OIDC, con id_token_hint y el
      // post_logout_redirect_uri de la configuración (/login).
      this.oidc.logoff().subscribe();
      return;
    }
    this.oidc.logoffLocal();
    const params = new URLSearchParams({
      client_id: environment.auth.clientId,
      logout_uri: `${window.location.origin}/login`,
    });
    window.location.href = `${environment.auth.domain}/logout?${params}`;
  }

  hasAnyRole(...roles: Role[]): boolean {
    return roles.some((r) => this.roles().includes(r));
  }

  /** Pide tokens nuevos a Cognito usando el refresh token y actualiza los claims. */
  renewTokens(): Observable<AccessTokenClaims | null> {
    return this.oidc.forceRefreshSession().pipe(switchMap(() => this.refreshFromStorage()));
  }

  /** Para los guards: asegura que los claims estén cargados antes de revisar roles. */
  ensureClaims(): Observable<AccessTokenClaims | null> {
    const current = this.claims();
    if (current && current.exp * 1000 > Date.now()) {
      return of(current);
    }
    return this.oidc.isAuthenticated().pipe(
      take(1),
      switchMap((auth) => (auth ? this.refreshFromStorage() : of(null))),
    );
  }

  private refreshFromStorage(): Observable<AccessTokenClaims | null> {
    return this.oidc.getAuthenticationResult().pipe(
      take(1),
      tap((result) => {
        const access = result?.access_token ?? null;
        this.accessToken.set(access);
        this.claims.set(access ? decodeJwt<AccessTokenClaims>(access) : null);
        this.idClaims.set(result?.id_token ? decodeJwt<IdTokenClaims>(result.id_token) : null);
      }),
      map(() => this.claims()),
    );
  }
}
