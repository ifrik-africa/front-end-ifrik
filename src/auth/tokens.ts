// Jeton d'accès toujours valide : renouvelé 30 s avant son expiration, un seul renouvellement à la fois
// (verrou partagé entre onglets : Keycloak n'accepte chaque jeton de rafraîchissement qu'une fois)
import { ErrorResponse, type User } from 'oidc-client-ts'
import { oidc } from './oidc'
import { sessionStore } from './session'

const MARGIN_S = 30
let pending: Promise<string | null> | null = null

function fresh(user: User): boolean {
  return user.expires_at !== undefined && user.expires_at - Date.now() / 1000 > MARGIN_S
}

async function renew(): Promise<string | null> {
  const user = await oidc.getUser()
  if (!user) return null
  // un autre onglet a pu renouveler pendant l'attente du verrou
  if (fresh(user)) return user.access_token
  try {
    const renewed = await oidc.signinSilent()
    return renewed?.access_token ?? null
  } catch (err) {
    if (err instanceof ErrorResponse) {
      // sans verrou entre onglets (adresse sans HTTPS), un autre onglet a pu utiliser ce jeton juste avant
      if (!navigator.locks) {
        await new Promise((resolve) => setTimeout(resolve, 1500))
        const latest = await oidc.getUser()
        if (latest && fresh(latest)) return latest.access_token
      }
      // session Keycloak terminée (expirée, révoquée, compte désactivé)
      await oidc.removeUser()
      sessionStore.end('expired')
      return null
    }
    // Keycloak injoignable : on garde la session, la requête échouera d'elle-même
    return user.access_token
  }
}

async function renewOnce(): Promise<string | null> {
  if (!navigator.locks) return renew()
  return await navigator.locks.request('ifrik.renew', renew)
}

export async function validAccessToken(): Promise<string | null> {
  const user = await oidc.getUser()
  if (!user) return null
  if (fresh(user)) return user.access_token
  pending ??= renewOnce().finally(() => {
    pending = null
  })
  return pending
}
