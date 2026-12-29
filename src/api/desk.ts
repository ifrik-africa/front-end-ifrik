// Guichet de l'agent : transferts encaissés ou payés en espèces, dépôts et retraits des portefeuilles
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { AgencyTransfer, CashBody } from './types'

/** transfert à traiter dans le pays de l'agence (référence IFK-…) */
export function useDeskTransfer(reference: string) {
  return useQuery({
    queryKey: keys.deskTransfer(reference),
    enabled: reference !== '',
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/agent/transfers/{reference}', { params: { path: { reference } } })),
    retry: false,
    // recherche ponctuelle : pas de relecture automatique une fois l'opération faite
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
}

function useDeskUpdate() {
  const qc = useQueryClient()
  return (t: AgencyTransfer) => {
    qc.setQueryData(keys.deskTransfer(t.reference), t)
    qc.invalidateQueries({ queryKey: keys.deskRequests })
    qc.invalidateQueries({ queryKey: keys.agency })
  }
}

/** dépôt au guichet : montant compté égal au total (frais compris), UV débités, dépôt confirmé */
export function useCashIn() {
  const update = useDeskUpdate()
  return useMutation({
    mutationFn: async ({ reference, version, receivedXaf }: { reference: string; version: number; receivedXaf: number }) =>
      unwrap(
        await api.POST('/api/v1/agent/transfers/{reference}/cash-in', {
          params: { path: { reference } },
          body: { version, receivedXaf },
        }),
      ),
    onSuccess: update,
  })
}

/** retrait au guichet : code secret vérifié, espèces remises, UV crédités, transfert payé */
export function useCashOut() {
  const update = useDeskUpdate()
  return useMutation({
    mutationFn: async ({ reference, version, pickupCode }: { reference: string; version: number; pickupCode: string }) =>
      unwrap(
        await api.POST('/api/v1/agent/transfers/{reference}/cash-out', {
          params: { path: { reference } },
          body: { version, pickupCode },
        }),
      ),
    onSuccess: update,
  })
}

/** nom du titulaire d'un portefeuille du pays, avant de déposer ou de retirer */
export function useLookupHolder() {
  return useMutation({
    mutationFn: async (phone: string) => unwrap(await api.POST('/api/v1/agent/wallets/lookup', { body: { phone } })),
  })
}

export function useWalletDeposit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: CashBody; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/agent/wallets/deposits', {
          body,
          params: { header: { 'Idempotency-Key': idempotencyKey } },
        }),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.agency }),
  })
}

/** proposer un retrait : le client le confirme sur son téléphone avec son code PIN */
export function useProposeWithdrawal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: CashBody) => unwrap(await api.POST('/api/v1/agent/wallets/withdrawals', { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['desk', 'withdrawals'] }),
  })
}

export function useDeskWithdrawals(page: number, size = 10) {
  return useQuery({
    queryKey: keys.deskWithdrawals(page),
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/agent/wallets/withdrawals', { params: { query: { page, size } } })),
    placeholderData: keepPreviousData,
    refetchInterval: 10_000,
  })
}
