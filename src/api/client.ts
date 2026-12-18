// Client de l'API avec le jeton d'accès ; un 401 ferme la session
import createClient, { type Middleware } from 'openapi-fetch'
import { sessionStore } from '../auth/session'
import { validAccessToken } from '../auth/tokens'
import { API_URL } from './http'
import type { paths } from './schema'

const isPublic = (path: string) => path.startsWith('/api/v1/auth/')

const auth: Middleware = {
  async onRequest({ request, schemaPath }) {
    if (isPublic(schemaPath)) return undefined
    const token = await validAccessToken()
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    return request
  },
  onResponse({ response, schemaPath }) {
    if (response.status === 401 && !isPublic(schemaPath)) sessionStore.end('expired')
    return undefined
  },
}

export const api = createClient<paths>({ baseUrl: API_URL })
api.use(auth)
