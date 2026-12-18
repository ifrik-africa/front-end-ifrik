// Transferts du client : devis, création, suivi, dépôt, reçu, annulation
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { NewTransfer, QuoteRequest, TransferListQuery, TransferView } from './types'

const LIVE = 30_000

export function useQuote(req: QuoteRequest | null) {
  return useQuery({
    queryKey: keys.quote(req?.originCountry ?? '', req?.destinationCountry ?? '', req?.amountXaf ?? 0),
    enabled: req !== null,
    queryFn: async () => unwrap(await api.POST('/api/v1/transfers/quote', { body: req! })),
    retry: false,
    staleTime: 60_000,
  })
}

export function useCreateTransfer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: NewTransfer; idempotencyKey: string }) =>
      unwrap(await api.POST('/api/v1/transfers', { body, params: { header: { 'Idempotency-Key': idempotencyKey } } })),
    onSuccess: (t) => {
      qc.setQueryData(keys.myTransfer(t.id), t)
      qc.invalidateQueries({ queryKey: keys.myTransfers })
    },
  })
}

export function useMyTransfers(query: TransferListQuery) {
  return useQuery({
    queryKey: keys.myTransferList(query),
    queryFn: async () => unwrap(await api.GET('/api/v1/transfers', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useMyTransfer(id: string) {
  return useQuery({
    queryKey: keys.myTransfer(id),
    queryFn: async () => unwrap(await api.GET('/api/v1/transfers/{id}', { params: { path: { id } } })),
    refetchInterval: LIVE,
  })
}

export function useDepositInstructions(id: string, enabled: boolean) {
  return useQuery({
    queryKey: keys.depositInstructions(id),
    enabled,
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/transfers/{id}/deposit-instructions', { params: { path: { id } } })),
    staleTime: 5 * 60_000,
  })
}

function useTransferUpdate() {
  const qc = useQueryClient()
  return (t: TransferView) => {
    qc.setQueryData(keys.myTransfer(t.id), t)
    qc.invalidateQueries({ queryKey: keys.myTransfers })
  }
}

export interface DepositProofInput {
  file: File
  version: number
  depositDate: string
  declaredReference?: string
  collectionPointId?: string
  idempotencyKey: string
}

export function useSubmitDepositProof(id: string) {
  const update = useTransferUpdate()
  return useMutation({
    mutationFn: async (input: DepositProofInput) => {
      const form = new FormData()
      form.append('file', input.file)
      form.append('version', String(input.version))
      form.append('depositDate', input.depositDate)
      if (input.declaredReference) form.append('declaredReference', input.declaredReference)
      if (input.collectionPointId) form.append('collectionPointId', input.collectionPointId)
      return unwrap(
        await api.POST('/api/v1/transfers/{id}/deposit-proofs', {
          params: { path: { id }, header: { 'Idempotency-Key': input.idempotencyKey } },
          body: form,
        }),
      )
    },
    onSuccess: update,
  })
}

export function useCancelMyTransfer(id: string) {
  const update = useTransferUpdate()
  return useMutation({
    mutationFn: async ({ version, reason }: { version: number; reason?: string }) =>
      unwrap(await api.POST('/api/v1/transfers/{id}/cancel', { params: { path: { id } }, body: { version, reason } })),
    onSuccess: update,
  })
}

export function useReceipt(scope: 'client' | 'staff', id: string) {
  return useQuery({
    queryKey: keys.receipt(scope, id),
    queryFn: async () =>
      scope === 'client'
        ? unwrap(await api.GET('/api/v1/transfers/{id}/receipt', { params: { path: { id } } }))
        : unwrap(await api.GET('/api/v1/backoffice/transfers/{id}/receipt', { params: { path: { id } } })),
    retry: false,
  })
}
