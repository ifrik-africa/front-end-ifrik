// Pays, corridors et modes de réception
import { useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { countryLabel } from '../utils/labels'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'

const HOUR = 3_600_000

export function useCountries() {
  return useQuery({
    queryKey: keys.countries,
    queryFn: async () => unwrap(await api.GET('/api/v1/countries')),
    staleTime: HOUR,
  })
}

export function useCorridors() {
  return useQuery({
    queryKey: keys.corridors,
    queryFn: async () => unwrap(await api.GET('/api/v1/corridors')),
    staleTime: 5 * 60_000,
  })
}

export function usePayoutMethods(corridorId: string | undefined) {
  return useQuery({
    queryKey: keys.payoutMethods(corridorId ?? ''),
    enabled: Boolean(corridorId),
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/corridors/{id}/payout-methods', { params: { path: { id: corridorId! } } })),
    staleTime: 5 * 60_000,
  })
}

/** nom du pays à partir de son code (TD → Tchad) */
export function useCountryName() {
  const { data } = useCountries()
  return useCallback(
    (code: string | null | undefined) => {
      if (!code) return '—'
      return data?.find((c) => c.code === code)?.name ?? countryLabel(code)
    },
    [data],
  )
}
