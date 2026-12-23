import type { Role } from '../api/types'

/** écran d'accueil selon le rôle */
export function homeFor(role: Role): string {
  switch (role) {
    case 'CLIENT':
      return '/'
    case 'AGENT':
      return '/guichet'
    case 'SUPER_PARTNER':
      return '/partenaire'
    default:
      return '/bo'
  }
}
