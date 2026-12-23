// Client sans jeton : inscription (la connexion passe par Keycloak)
import createClient from 'openapi-fetch'
import type { paths } from './schema'

/** vide en développement : /api passe par le relais de Vite */
export const API_URL: string = import.meta.env.VITE_API_URL ?? ''

export const publicApi = createClient<paths>({ baseUrl: API_URL })
