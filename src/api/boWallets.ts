// Back-office : portefeuilles des clients (suspension, code PIN) et marchands
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { errorCode, unwrap } from './errors'
import { keys } from './keys'
import type { NewMerchant, Wallet, WalletStatus } from './types'

/** portefeuille d'un client ; null s'il n'en a pas ouvert */
export function useBoWallet(userId: string) {
  return useQuery({
    queryKey: keys.boWallet(userId),
    queryFn: async (): Promise<Wallet | null> => {
      try {
        return unwrap(await api.GET('/api/v1/backoffice/wallets/{userId}', { params: { path: { userId } } }))
      } catch (err) {
        const code = errorCode(err)
        if (code === 'WALLET_NOT_ACTIVATED' || code === 'RESOURCE_NOT_FOUND') return null
        throw err
      }
    },
  })
}

export function useBoWalletOperations(userId: string, page: number, enabled: boolean, size = 20) {
  return useQuery({
    queryKey: keys.boWalletOperations(userId, page),
    enabled,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/backoffice/wallets/{userId}/operations', {
          params: { path: { userId }, query: { page, size } },
        }),
      ),
    placeholderData: keepPreviousData,
  })
}

export function useSetWalletStatus(userId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { status: WalletStatus; version: number }) =>
      unwrap(await api.PATCH('/api/v1/backoffice/wallets/{userId}', { params: { path: { userId } }, body })),
    onSuccess: (w) => qc.setQueryData(keys.boWallet(userId), w),
  })
}

/** après contrôle d'identité : le client choisit un nouveau code */
export function useResetPin(userId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () =>
      unwrap(await api.POST('/api/v1/backoffice/wallets/{userId}/reset-pin', { params: { path: { userId } } })),
    onSuccess: (w) => qc.setQueryData(keys.boWallet(userId), w),
  })
}

export function useMerchants(page: number, size = 20) {
  return useQuery({
    queryKey: keys.merchantList(page),
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/backoffice/merchants', { params: { query: { page, size, sort: ['code,asc'] } } })),
    placeholderData: keepPreviousData,
  })
}

export function useCreateMerchant() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: NewMerchant) => unwrap(await api.POST('/api/v1/admin/merchants', { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.merchants }),
  })
}

export function useSetMerchantActive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, active, version }: { id: string; active: boolean; version: number }) =>
      unwrap(await api.PATCH('/api/v1/admin/merchants/{id}', { params: { path: { id } }, body: { active, version } })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.merchants }),
  })
}
