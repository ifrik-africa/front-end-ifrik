// Jeton d'accès toujours valide : renouvelé 30 s avant son expiration, une seule demande à la fois
import { publicApi } from '../api/http'
import { sessionStore } from './session'

const MARGIN_MS = 30_000
let pending: Promise<string | null> | null = null

async function renew(refreshToken: string): Promise<string | null> {
  try {
    const { data } = await publicApi.POST('/api/v1/auth/refresh', { body: { refreshToken } })
    if (!data) {
      sessionStore.end('expired')
      return null
    }
    sessionStore.start(data)
    return data.accessToken
  } catch {
    // serveur injoignable : on garde la session, la requête échouera d'elle-même
    return sessionStore.get()?.accessToken ?? null
  }
}

export async function validAccessToken(): Promise<string | null> {
  const s = sessionStore.get()
  if (!s) return null
  if (s.accessExpiresAt - Date.now() > MARGIN_MS) return s.accessToken
  pending ??= renew(s.refreshToken).finally(() => {
    pending = null
  })
  return pending
}
