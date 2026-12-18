// Profil de l'utilisateur connecté
import { useQuery } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: async () => unwrap(await api.GET('/api/v1/me')),
    staleTime: 60_000,
  })
}
