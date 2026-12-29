// Dossiers KYC à décider : liste, détail, décisions, pour le back-office ou un super partenaire habilité
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys, type KycScope } from './keys'
import type { KycListQuery } from './types'

/** le super partenaire ne voit que les dossiers contrôlés par ses agents, sans recherche ni dates */
export function useKycList(scope: KycScope, query: KycListQuery, enabled = true) {
  const { status, page, size, sort } = query
  return useQuery({
    queryKey: keys.kycList(scope, query),
    enabled,
    queryFn: async () =>
      scope === 'staff'
        ? unwrap(await api.GET('/api/v1/backoffice/kyc-files', { params: { query } }))
        : unwrap(await api.GET('/api/v1/agency/kyc-files', { params: { query: { status, page, size, sort } } })),
    placeholderData: keepPreviousData,
  })
}

export function useKycFile(scope: KycScope, id: string) {
  const params = { path: { id } }
  return useQuery({
    queryKey: keys.kycFile(scope, id),
    queryFn: async () =>
      scope === 'staff'
        ? unwrap(await api.GET('/api/v1/backoffice/kyc-files/{id}', { params }))
        : unwrap(await api.GET('/api/v1/agency/kyc-files/{id}', { params })),
  })
}

export type KycDecisionAction = 'VALIDATE' | 'REQUEST_COMPLEMENT' | 'REJECT'

export interface KycDecisionInput {
  action: KycDecisionAction
  version: number
  reason?: string
}

const DECISION = {
  staff: {
    VALIDATE: '/api/v1/backoffice/kyc-files/{id}/validate',
    REQUEST_COMPLEMENT: '/api/v1/backoffice/kyc-files/{id}/request-complement',
    REJECT: '/api/v1/backoffice/kyc-files/{id}/reject',
  },
  partner: {
    VALIDATE: '/api/v1/agency/kyc-files/{id}/validate',
    REQUEST_COMPLEMENT: '/api/v1/agency/kyc-files/{id}/request-complement',
    REJECT: '/api/v1/agency/kyc-files/{id}/reject',
  },
} as const

export function useKycDecision(scope: KycScope, id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ action, version, reason }: KycDecisionInput) =>
      unwrap(await api.POST(DECISION[scope][action], { params: { path: { id } }, body: { version, reason } })),
    onSuccess: (file) => {
      qc.setQueryData(keys.kycFile(scope, id), file)
      qc.invalidateQueries({ queryKey: keys.kycFiles(scope) })
      qc.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}
