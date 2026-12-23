// Session de l'utilisateur : profil court (nom, rôle) lu sur /me ; les jetons restent dans oidc.ts
import type { AuthUser } from '../api/types'
import { hasStoredTokens } from './oidc'

export interface Session {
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
    if (!raw || !hasStoredTokens()) return null
    const s = JSON.parse(raw) as Session
    return s.user?.id && s.user.role ? s : null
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

  start(user: AuthUser) {
    current = { user }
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
