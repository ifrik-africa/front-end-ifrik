// Tableau de bord du back-office : compteurs et files d'attente
import { useQuery } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'

export function useDashboard(enabled = true) {
  return useQuery({
    queryKey: keys.dashboard,
    enabled,
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/dashboard')),
    refetchInterval: 30_000,
  })
}
