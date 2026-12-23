// Barème par pays et par opération : limites, frais, taxes, commissions
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { TariffUpdate } from './types'

export function useTariffs() {
  return useQuery({
    queryKey: keys.tariffs,
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/uv-tariffs')),
  })
}

export function useUpdateTariff() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: TariffUpdate & { id: string }) =>
      unwrap(await api.PUT('/api/v1/admin/uv-tariffs/{id}', { params: { path: { id } }, body })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.tariffs }),
  })
}
