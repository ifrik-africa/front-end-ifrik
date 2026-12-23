// Adresse de Keycloak, choisie au chargement de la page, dans cet ordre :
// 1. réglage du conteneur (config.js, variable IFRIK_KEYCLOAK_PUBLIC_URL), sans reconstruire l'image
// 2. variable de construction VITE_OIDC_AUTHORITY
// 3. la machine qui sert la page, port 8081 (réglage par défaut du backend)

declare global {
  interface Window {
    /** réglages écrits au démarrage du conteneur (public/config.js en développement) */
    IFRIK_CONFIG?: { keycloakUrl?: string }
  }
}

const REALM = 'ifrik'
const DEFAULT_PORT = '8081'

/** adresse du realm : accepte l'adresse de Keycloak seule ou déjà suivie de /realms/… */
export function realmUrl(address: string): string {
  const url = address.trim().replace(/\/+$/, '')
  return /\/realms\/[^/]+$/.test(url) ? url : `${url}/realms/${REALM}`
}

export function keycloakAuthority(
  runtime: string | undefined,
  built: string | undefined,
  page: Pick<Location, 'protocol' | 'hostname'>,
): string {
  const address = [runtime, built]
    .map((value) => value?.trim())
    .find((value) => value && /^https?:\/\/[^/]/i.test(value))
  return address ? realmUrl(address) : `${page.protocol}//${page.hostname}:${DEFAULT_PORT}/realms/${REALM}`
}
