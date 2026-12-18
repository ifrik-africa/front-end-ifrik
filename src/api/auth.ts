// Connexion, inscription, déconnexion
import { useMutation } from '@tanstack/react-query'
import { sessionStore } from '../auth/session'
import { unwrap } from './errors'
import { publicApi } from './http'
import type { LoginRequest, RegisterRequest } from './types'

export function useLogin() {
  return useMutation({
    mutationFn: async (body: LoginRequest) => unwrap(await publicApi.POST('/api/v1/auth/login', { body })),
    onSuccess: (res) => sessionStore.start(res),
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: async (body: RegisterRequest) => unwrap(await publicApi.POST('/api/v1/auth/register', { body })),
    onSuccess: (res) => sessionStore.start(res),
  })
}

export async function logout(): Promise<void> {
  const s = sessionStore.get()
  if (s) {
    try {
      await publicApi.POST('/api/v1/auth/logout', { body: { refreshToken: s.refreshToken } })
    } catch {
      // la session locale est fermée quoi qu'il arrive
    }
  }
  sessionStore.end('logout')
}

export function useLogout() {
  return useMutation({ mutationFn: logout })
}
