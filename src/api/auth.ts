// Inscription, connexion et déconnexion par Keycloak, profil de session
import { useMutation } from '@tanstack/react-query'
import { oidc } from '../auth/oidc'
import { sessionStore } from '../auth/session'
import { api } from './client'
import { unwrap } from './errors'
import { publicApi } from './http'
import type { AuthUser, RegisterRequest } from './types'

/** ouvre la page de connexion Keycloak ; from = écran à rouvrir au retour */
export function signIn(options: { from?: string; loginHint?: string } = {}): Promise<void> {
  return oidc.signinRedirect({ state: { from: options.from }, login_hint: options.loginHint })
}

/** retour de Keycloak : jetons enregistrés, profil lu sur /me, session ouverte ; renvoie l'écran demandé */
export async function completeSignIn(): Promise<{ user: AuthUser; from?: string }> {
  const tokens = await oidc.signinRedirectCallback()
  const me = unwrap(await api.GET('/api/v1/me'))
  const user: AuthUser = { id: me.id, displayName: me.displayName, role: me.role }
  sessionStore.start(user)
  return { user, from: (tokens.state as { from?: string } | undefined)?.from }
}

export function useRegister() {
  return useMutation({
    mutationFn: async (body: RegisterRequest) => unwrap(await publicApi.POST('/api/v1/auth/register', { body })),
  })
}

export async function logout(): Promise<void> {
  sessionStore.end('logout')
  try {
    await oidc.signoutRedirect()
  } catch {
    // Keycloak injoignable : la session locale est fermée quoi qu'il arrive
    await oidc.removeUser()
  }
}

export function useLogout() {
  return useMutation({ mutationFn: logout })
}
