// Dossiers KYC côté back-office : liste, détail, décisions
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { KycFile, KycListQuery } from './types'

export function useBoKycList(query: KycListQuery) {
  return useQuery({
    queryKey: keys.boKycList(query),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/kyc-files', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useBoKycFile(id: string) {
  return useQuery({
    queryKey: keys.boKycFile(id),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/kyc-files/{id}', { params: { path: { id } } })),
  })
}

export type KycDecisionAction = 'VALIDATE' | 'REQUEST_COMPLEMENT' | 'REJECT'

export interface KycDecisionInput {
  action: KycDecisionAction
  version: number
  reason?: string
}

async function decide(id: string, { action, version, reason }: KycDecisionInput): Promise<KycFile> {
  const params = { path: { id } }
  const body = { version, reason }
  switch (action) {
    case 'VALIDATE':
      return unwrap(await api.POST('/api/v1/backoffice/kyc-files/{id}/validate', { params, body }))
    case 'REQUEST_COMPLEMENT':
      return unwrap(await api.POST('/api/v1/backoffice/kyc-files/{id}/request-complement', { params, body }))
    case 'REJECT':
      return unwrap(await api.POST('/api/v1/backoffice/kyc-files/{id}/reject', { params, body }))
  }
}

export function useKycDecision(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: KycDecisionInput) => decide(id, input),
    onSuccess: (file) => {
      qc.setQueryData(keys.boKycFile(id), file)
      qc.invalidateQueries({ queryKey: keys.boKyc })
      qc.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}
