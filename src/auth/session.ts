// Session de l'utilisateur : jetons et profil court, gardés dans le navigateur
import type { AuthResponse, AuthUser } from '../api/types'

export interface Session {
  accessToken: string
  /** horodatage ms */
  accessExpiresAt: number
  refreshToken: string
  refreshExpiresAt: number
  user: AuthUser
}

export type EndReason = 'logout' | 'expired'

const KEY = 'ifrik.session'
const listeners = new Set<() => void>()

let current: Session | null = read()
let endReason: EndReason | null = null

function read(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Session
    return s.refreshExpiresAt > Date.now() ? s : null
  } catch {
    return null
  }
}

function emit() {
  listeners.forEach((l) => l())
}

export const sessionStore = {
  get(): Session | null {
    return current
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  start(res: AuthResponse) {
    const now = Date.now()
    current = {
      accessToken: res.accessToken,
      accessExpiresAt: now + res.expiresIn * 1000,
      refreshToken: res.refreshToken,
      refreshExpiresAt: now + res.refreshExpiresIn * 1000,
      user: res.user,
    }
    endReason = null
    localStorage.setItem(KEY, JSON.stringify(current))
    emit()
  },

  end(reason: EndReason) {
    if (!current) return
    current = null
    endReason = reason
    localStorage.removeItem(KEY)
    emit()
  },

  /** motif de la dernière fin de session (lu une fois par la page de connexion) */
  takeEndReason(): EndReason | null {
    const r = endReason
    endReason = null
    return r
  },
}

// même session dans tous les onglets
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return
  current = read()
  emit()
})
