// Connexion Keycloak (OpenID Connect, code + PKCE) ; les jetons sont gardés dans le navigateur
import { UserManager, WebStorageStateStore } from 'oidc-client-ts'
import { keycloakAuthority } from './keycloak'

const origin = window.location.origin

export const OIDC_AUTHORITY: string = keycloakAuthority(
  window.IFRIK_CONFIG?.keycloakUrl,
  import.meta.env.VITE_OIDC_AUTHORITY,
  window.location,
)
export const OIDC_CLIENT_ID: string = import.meta.env.VITE_OIDC_CLIENT_ID || 'ifrik-web'

export const oidc = new UserManager({
  authority: OIDC_AUTHORITY,
  client_id: OIDC_CLIENT_ID,
  redirect_uri: `${origin}/connexion/retour`,
  post_logout_redirect_uri: `${origin}/connexion`,
  scope: 'openid',
  ui_locales: 'fr',
  // même session dans tous les onglets ; le renouvellement est fait à la demande (tokens.ts)
  userStore: new WebStorageStateStore({ store: window.localStorage }),
  automaticSilentRenew: false,
  monitorSession: false,
})

/** jetons présents dans le navigateur (lecture directe, sans attendre) */
export function hasStoredTokens(): boolean {
  try {
    return localStorage.getItem(`oidc.user:${OIDC_AUTHORITY}:${OIDC_CLIENT_ID}`) !== null
  } catch {
    return false
  }
}
