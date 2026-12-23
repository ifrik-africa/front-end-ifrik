// Transferts côté back-office : liste, détail, décisions, notes internes
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { TransferAction, TransferListQuery, TransferView } from './types'

export function useBoTransfers(query: TransferListQuery) {
  return useQuery({
    queryKey: keys.boTransferList(query),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/transfers', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useBoTransfer(id: string) {
  return useQuery({
    queryKey: keys.boTransfer(id),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/transfers/{id}', { params: { path: { id } } })),
    refetchInterval: 30_000,
  })
}

/** actions de l'opérateur (celles du client et du guichet sont exclues) */
export type StaffTransferAction = Exclude<TransferAction, 'SUBMIT_PROOF' | 'WALLET_PAY' | 'AGENCY_CASH_IN' | 'AGENCY_CASH_OUT'>

export interface DecisionInput {
  action: StaffTransferAction
  version: number
  reason?: string
}

async function decide(id: string, { action, version, reason }: DecisionInput): Promise<TransferView> {
  const path = { path: { id } }
  switch (action) {
    case 'CONFIRM_DEPOSIT':
      return unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/confirm-deposit', { params: path, body: { version } }))
    case 'REJECT_DEPOSIT':
      return unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/reject-deposit', { params: path, body: { version, reason } }))
    case 'START_PROCESSING':
      return unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/start-processing', { params: path, body: { version } }))
    case 'MARK_PAID':
      return unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/mark-paid', { params: path, body: { version } }))
    case 'CANCEL':
      return unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/cancel', { params: path, body: { version, reason } }))
    case 'REJECT':
      return unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/reject', { params: path, body: { version, reason } }))
  }
}

export function useTransferDecision(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: DecisionInput) => decide(id, input),
    onSuccess: (t) => {
      qc.setQueryData(keys.boTransfer(id), t)
      qc.invalidateQueries({ queryKey: keys.boTransfers })
      qc.invalidateQueries({ queryKey: keys.dashboard })
    },
  })
}

export function useAddComment(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (text: string) =>
      unwrap(await api.POST('/api/v1/backoffice/transfers/{id}/comments', { params: { path: { id } }, body: { text } })),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.boTransfer(id) }),
  })
}
