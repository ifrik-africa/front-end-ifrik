// Back-office : réseau (super partenaires, agents), UV en circulation, ventes et demandes d'UV
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type {
  AgencyListQuery,
  AgencyPermission,
  AgencyStatus,
  NewSuperPartner,
  UvIssue,
  UvRequestListQuery,
} from './types'

export function useAgencies(query: AgencyListQuery, enabled = true) {
  return useQuery({
    queryKey: keys.agencies(query),
    enabled,
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/agencies', { params: { query } })),
    placeholderData: keepPreviousData,
  })
}

export function useBoAgency(id: string) {
  return useQuery({
    queryKey: keys.boAgency(id),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/agencies/{id}', { params: { path: { id } } })),
  })
}

export function useBoAgencyOperations(id: string, page: number, size = 20) {
  return useQuery({
    queryKey: keys.boAgencyOperations(id, page),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/backoffice/agencies/{id}/uv-operations', { params: { path: { id }, query: { page, size } } }),
      ),
    placeholderData: keepPreviousData,
  })
}

export function useUvPosition() {
  return useQuery({
    queryKey: keys.uvPosition,
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/uv-position')),
  })
}

/** vendre des UV à un super partenaire contre son versement */
export function useIssueUv(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: UvIssue; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/backoffice/super-partners/{id}/uv-issues', {
          params: { path: { id }, header: { 'Idempotency-Key': idempotencyKey } },
          body,
        }),
      ),
    onSuccess: (a) => {
      qc.setQueryData(keys.boAgency(id), a)
      qc.invalidateQueries({ queryKey: keys.network })
    },
  })
}

export function useUvRequests(query: UvRequestListQuery, refetchInterval?: number) {
  return useQuery({
    queryKey: keys.uvRequests(query),
    queryFn: async () => unwrap(await api.GET('/api/v1/backoffice/uv-requests', { params: { query } })),
    placeholderData: keepPreviousData,
    refetchInterval,
  })
}

export function useDecideUvRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, approve, version, reason }: { id: string; approve: boolean; version: number; reason?: string }) =>
      approve
        ? unwrap(await api.POST('/api/v1/backoffice/uv-requests/{id}/approve', { params: { path: { id } }, body: { version } }))
        : unwrap(
            await api.POST('/api/v1/backoffice/uv-requests/{id}/reject', { params: { path: { id } }, body: { version, reason } }),
          ),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.network }),
  })
}

export function useCreateSuperPartner() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: NewSuperPartner) => unwrap(await api.POST('/api/v1/admin/super-partners', { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.network }),
  })
}

/** suspendre ou réactiver un super partenaire ; ses agents sont bloqués avec lui */
export function useSetSuperPartnerStatus(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { status: AgencyStatus; version: number }) =>
      unwrap(await api.PATCH('/api/v1/admin/super-partners/{id}', { params: { path: { id } }, body })),
    onSuccess: (a) => {
      qc.setQueryData(keys.boAgency(id), a)
      qc.invalidateQueries({ queryKey: keys.network })
    },
  })
}

/** habilitations d'une agence : la liste envoyée remplace la précédente */
export function useSetAgencyPermissions(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { permissions: AgencyPermission[]; version: number }) =>
      unwrap(await api.PUT('/api/v1/admin/agencies/{id}/permissions', { params: { path: { id } }, body })),
    onSuccess: (a) => {
      qc.setQueryData(keys.boAgency(id), a)
      qc.invalidateQueries({ queryKey: keys.network })
    },
  })
}
