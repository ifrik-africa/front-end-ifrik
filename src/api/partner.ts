// Super partenaire : ses agents (création, suspension, UV) et leurs demandes d'UV
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { AgencyStatus, NewAgency, UvRequestListQuery, UvSupply } from './types'

export function useMyAgents() {
  return useQuery({
    queryKey: keys.agents,
    queryFn: async () => unwrap(await api.GET('/api/v1/super-partner/agents')),
  })
}

export function useMyAgent(id: string) {
  return useQuery({
    queryKey: keys.agent(id),
    queryFn: async () => unwrap(await api.GET('/api/v1/super-partner/agents/{id}', { params: { path: { id } } })),
  })
}

export function useCreateAgent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: NewAgency) => unwrap(await api.POST('/api/v1/super-partner/agents', { body })),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.agents }),
  })
}

export function useSetAgentStatus(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body: { status: AgencyStatus; version: number }) =>
      unwrap(await api.PATCH('/api/v1/super-partner/agents/{id}', { params: { path: { id } }, body })),
    onSuccess: (a) => {
      qc.setQueryData(keys.agent(id), a)
      qc.invalidateQueries({ queryKey: keys.agents, exact: true })
    },
  })
}

export function useAgentOperations(id: string, page: number, size = 20) {
  return useQuery({
    queryKey: keys.agentOperations(id, page),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/super-partner/agents/{id}/uv-operations', {
          params: { path: { id }, query: { page, size } },
        }),
      ),
    placeholderData: keepPreviousData,
  })
}

/** donner des UV à un agent : débités du solde du super partenaire */
export function useSupplyAgent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: UvSupply; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/super-partner/uv-supplies', {
          body,
          params: { header: { 'Idempotency-Key': idempotencyKey } },
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.partner })
      qc.invalidateQueries({ queryKey: keys.agency })
    },
  })
}

export function useAgentRequests(query: UvRequestListQuery, enabled = true) {
  return useQuery({
    queryKey: keys.agentRequests(query),
    enabled,
    queryFn: async () => unwrap(await api.GET('/api/v1/super-partner/uv-requests', { params: { query } })),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
}

export function useDecideAgentRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, approve, version, reason }: { id: string; approve: boolean; version: number; reason?: string }) =>
      approve
        ? unwrap(await api.POST('/api/v1/super-partner/uv-requests/{id}/approve', { params: { path: { id } }, body: { version } }))
        : unwrap(
            await api.POST('/api/v1/super-partner/uv-requests/{id}/reject', { params: { path: { id } }, body: { version, reason } }),
          ),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.partner })
      qc.invalidateQueries({ queryKey: keys.agency })
    },
  })
}
