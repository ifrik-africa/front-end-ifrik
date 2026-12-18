// Liste des clients du back-office
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { SearchQuery } from './types'

export function useClients(query: SearchQuery) {
  return useQuery({
    queryKey: keys.clients(query),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/clients', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}
