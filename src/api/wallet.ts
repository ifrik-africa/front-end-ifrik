// Portefeuille du client : solde, relevé, code PIN, envois, paiements, retraits à confirmer
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { errorCode, unwrap } from './errors'
import { keys } from './keys'
import type {
  ChangePinBody,
  MerchantPaymentBody,
  MerchantPaymentQuote,
  Wallet,
  WalletTransferBody,
  WalletTransferQuote,
} from './types'

/** portefeuille du client connecté ; null tant qu'il n'est pas ouvert */
export function useWallet(enabled = true) {
  return useQuery({
    queryKey: keys.wallet,
    enabled,
    queryFn: async (): Promise<Wallet | null> => {
      try {
        return unwrap(await api.GET('/api/v1/wallet'))
      } catch (err) {
        if (errorCode(err) === 'WALLET_NOT_ACTIVATED') return null
        throw err
      }
    },
  })
}

/** après une opération : nouveau solde, relevé à relire ; après une erreur de code PIN : statut à relire */
function useWalletSync() {
  const qc = useQueryClient()
  return {
    update: (w: Wallet) => {
      qc.setQueryData(keys.wallet, w)
      qc.invalidateQueries({ queryKey: ['wallet', 'operations'] })
    },
    refresh: () => qc.invalidateQueries({ queryKey: keys.wallet }),
  }
}

export function useOpenWallet() {
  const sync = useWalletSync()
  return useMutation({
    mutationFn: async (pin: string) => unwrap(await api.POST('/api/v1/wallet', { body: { pin } })),
    onSuccess: sync.update,
  })
}

export function useChangePin() {
  const sync = useWalletSync()
  return useMutation({
    mutationFn: async (body: ChangePinBody) => unwrap(await api.PUT('/api/v1/wallet/pin', { body })),
    onSuccess: sync.update,
    onError: sync.refresh,
  })
}

export function useWalletOperations(page: number, size = 10) {
  return useQuery({
    queryKey: keys.walletOperations(page),
    queryFn: async () => unwrap(await api.GET('/api/v1/wallet/operations', { params: { query: { page, size } } })),
    placeholderData: keepPreviousData,
  })
}

export function useTransferQuote() {
  return useMutation({
    mutationFn: async (body: WalletTransferQuote) => unwrap(await api.POST('/api/v1/wallet/transfers/quote', { body })),
  })
}

export function useWalletTransfer() {
  const sync = useWalletSync()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: WalletTransferBody; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/wallet/transfers', { body, params: { header: { 'Idempotency-Key': idempotencyKey } } }),
      ),
    onSuccess: sync.update,
    onError: sync.refresh,
  })
}

export function usePaymentQuote() {
  return useMutation({
    mutationFn: async (body: MerchantPaymentQuote) => unwrap(await api.POST('/api/v1/wallet/payments/quote', { body })),
  })
}

export function usePayMerchant() {
  const sync = useWalletSync()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: MerchantPaymentBody; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/wallet/payments', { body, params: { header: { 'Idempotency-Key': idempotencyKey } } }),
      ),
    onSuccess: sync.update,
    onError: sync.refresh,
  })
}

/** régler un transfert IFRIK (montant et frais) depuis le portefeuille */
export function usePayTransfer(transferId: string) {
  const sync = useWalletSync()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { version: number; pin: string }) =>
      unwrap(
        await api.POST('/api/v1/wallet/ifrik-transfers/{transferId}/pay', { params: { path: { transferId } }, body }),
      ),
    onSuccess: (w) => {
      sync.update(w)
      qc.invalidateQueries({ queryKey: keys.myTransfer(transferId) })
      qc.invalidateQueries({ queryKey: keys.myTransfers })
    },
    onError: sync.refresh,
  })
}

/** retraits proposés par un agent : relus souvent, le client est au guichet */
export function useMyWithdrawals() {
  return useQuery({
    queryKey: keys.myWithdrawals,
    queryFn: async () => unwrap(await api.GET('/api/v1/wallet/withdrawals', { params: { query: { page: 0, size: 10 } } })),
    refetchInterval: 10_000,
  })
}

export function useConfirmWithdrawal() {
  const sync = useWalletSync()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string; version: number; pin: string }) =>
      unwrap(await api.POST('/api/v1/wallet/withdrawals/{id}/confirm', { params: { path: { id } }, body })),
    onSuccess: () => {
      sync.refresh()
      qc.invalidateQueries({ queryKey: ['wallet', 'operations'] })
    },
    onError: sync.refresh,
    onSettled: () => qc.invalidateQueries({ queryKey: keys.myWithdrawals }),
  })
}

export function useRefuseWithdrawal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, version }: { id: string; version: number }) =>
      unwrap(await api.POST('/api/v1/wallet/withdrawals/{id}/refuse', { params: { path: { id } }, body: { version } })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.myWithdrawals }),
  })
}
