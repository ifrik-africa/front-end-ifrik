import { describe, expect, it } from 'vitest'
import { keycloakAuthority, realmUrl } from './keycloak'

const page = { protocol: 'http:', hostname: '192.168.1.20' }

describe('keycloakAuthority', () => {
  it('prend d’abord le réglage du conteneur', () => {
    expect(keycloakAuthority('https://auth.example.com', 'http://localhost:8081/realms/ifrik', page)).toBe(
      'https://auth.example.com/realms/ifrik',
    )
  })

  it('prend ensuite la variable de construction', () => {
    expect(keycloakAuthority('', 'http://localhost:8081/realms/ifrik', page)).toBe('http://localhost:8081/realms/ifrik')
  })

  it('sans réglage, vise la machine qui sert la page sur le port 8081', () => {
    expect(keycloakAuthority(undefined, '', page)).toBe('http://192.168.1.20:8081/realms/ifrik')
    expect(keycloakAuthority('', undefined, { protocol: 'http:', hostname: 'localhost' })).toBe(
      'http://localhost:8081/realms/ifrik',
    )
  })

  it('ignore une valeur qui n’est pas une adresse web', () => {
    expect(keycloakAuthority('${IFRIK_KEYCLOAK_PUBLIC_URL}', 'localhost:8081', page)).toBe(
      'http://192.168.1.20:8081/realms/ifrik',
    )
  })
})

describe('realmUrl', () => {
  it('ajoute le realm à l’adresse de Keycloak', () => {
    expect(realmUrl(' http://192.168.1.20:8081/ ')).toBe('http://192.168.1.20:8081/realms/ifrik')
  })

  it('garde une adresse déjà complète', () => {
    expect(realmUrl('https://auth.example.com/realms/ifrik/')).toBe('https://auth.example.com/realms/ifrik')
  })
})
