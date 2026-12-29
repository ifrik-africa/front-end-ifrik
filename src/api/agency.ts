// Mon agence (super partenaire ou agent) : solde UV, seuil d'alerte, demandes et retours d'UV, commissions
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { Agency, UvRequestBody } from './types'

export function useMyAgency() {
  return useQuery({
    queryKey: keys.myAgency,
    queryFn: async () => unwrap(await api.GET('/api/v1/agency/me')),
    refetchInterval: 30_000,
  })
}

/** solde changé : agence et relevés à relire */
function useAgencyUpdate() {
  const qc = useQueryClient()
  return (a?: Agency) => {
    if (a) qc.setQueryData(keys.myAgency, a)
    qc.invalidateQueries({ queryKey: keys.agency })
  }
}

export function useSetThreshold() {
  const update = useAgencyUpdate()
  return useMutation({
    mutationFn: async (body: { lowBalanceThresholdXaf: number; version: number }) =>
      unwrap(await api.PATCH('/api/v1/agency/me', { body })),
    onSuccess: update,
  })
}

export function useMyUvOperations(page: number, size = 20) {
  return useQuery({
    queryKey: keys.myUvOperations(page, size),
    queryFn: async () => unwrap(await api.GET('/api/v1/agency/uv-operations', { params: { query: { page, size } } })),
    placeholderData: keepPreviousData,
  })
}

export function useMyUvRequests(page: number, size = 20) {
  return useQuery({
    queryKey: keys.myUvRequests(page),
    queryFn: async () => unwrap(await api.GET('/api/v1/agency/uv-requests', { params: { query: { page, size } } })),
    placeholderData: keepPreviousData,
  })
}

export function useRequestUv() {
  const update = useAgencyUpdate()
  return useMutation({
    mutationFn: async (body: UvRequestBody) => unwrap(await api.POST('/api/v1/agency/uv-requests', { body })),
    onSuccess: () => update(),
  })
}

export function useReturnUv() {
  const update = useAgencyUpdate()
  return useMutation({
    mutationFn: async ({ amountXaf, idempotencyKey }: { amountXaf: number; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/agency/uv-returns', {
          body: { amountXaf },
          params: { header: { 'Idempotency-Key': idempotencyKey } },
        }),
      ),
    onSuccess: update,
  })
}

export function useMyCommissions(page: number, size = 20) {
  return useQuery({
    queryKey: keys.myCommissions(page),
    queryFn: async () => unwrap(await api.GET('/api/v1/agency/commissions', { params: { query: { page, size } } })),
    placeholderData: keepPreviousData,
  })
}

export function usePayOutCommissions() {
  const update = useAgencyUpdate()
  return useMutation({
    mutationFn: async ({ amountXaf, idempotencyKey }: { amountXaf: number; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/agency/commission-payouts', {
          body: { amountXaf },
          params: { header: { 'Idempotency-Key': idempotencyKey } },
        }),
      ),
    onSuccess: update,
  })
}
