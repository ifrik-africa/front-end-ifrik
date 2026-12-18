// Administration : comptes, corridors, points de collecte, modes de réception, démo
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type {
  CollectionPointRequest,
  CorridorUpdateRequest,
  CreateOperatorRequest,
  PayoutOptionUpdateRequest,
  UserListQuery,
} from './types'

export function useUsers(query: UserListQuery) {
  return useQuery({
    queryKey: keys.userList(query),
    queryFn: async () => unwrap(await api.GET('/api/v1/admin/users', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useCreateOperator() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: CreateOperatorRequest) => unwrap(await api.POST('/api/v1/admin/users', { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.users }),
  })
}

export function useSetUserEnabled() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, enabled, version }: { id: string; enabled: boolean; version: number }) =>
      unwrap(await api.PATCH('/api/v1/admin/users/{id}', { params: { path: { id } }, body: { enabled, version } })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.users }),
  })
}

export function useUpdateCorridor() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: CorridorUpdateRequest & { id: string }) =>
      unwrap(await api.PUT('/api/v1/admin/corridors/{id}', { params: { path: { id } }, body })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.corridors }),
  })
}

export function useCollectionPoints(country?: string) {
  return useQuery({
    queryKey: keys.collectionPoints(country),
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/admin/collection-points', { params: { query: country ? { country } : {} } })),
  })
}

export function useSaveCollectionPoint() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: CollectionPointRequest & { id?: string }) =>
      id
        ? unwrap(await api.PUT('/api/v1/admin/collection-points/{id}', { params: { path: { id } }, body }))
        : unwrap(await api.POST('/api/v1/admin/collection-points', { body })),
    onSettled: () => qc.invalidateQueries({ queryKey: ['admin', 'collection-points'] }),
  })
}

export function usePayoutOptions() {
  return useQuery({
    queryKey: keys.payoutOptions,
    queryFn: async () => unwrap(await api.GET('/api/v1/admin/payout-options')),
  })
}

export function useUpdatePayoutOption() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...body }: PayoutOptionUpdateRequest & { id: string }) =>
      unwrap(await api.PUT('/api/v1/admin/payout-options/{id}', { params: { path: { id } }, body })),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.payoutOptions }),
  })
}

export function useDemoReset() {
  return useMutation({
    mutationFn: async () => unwrap(await api.POST('/api/v1/admin/demo/reset')),
  })
}
