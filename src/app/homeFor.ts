import type { Role } from '../api/types'

/** écran d'accueil selon le rôle */
export function homeFor(role: Role): string {
  return role === 'CLIENT' ? '/' : '/bo'
}
