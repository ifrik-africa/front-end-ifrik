// Filtres, tri et page d'une liste gardés dans l'adresse (partage du lien, retour arrière)
import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

export interface ListParams {
  page: number
  sort: string
  get: (key: string) => string
  getAll: (key: string) => string[]
  /** met à jour des filtres et revient à la première page */
  setFilters: (values: Record<string, string | string[] | undefined>) => void
  setPage: (page: number) => void
  setSort: (sort: string) => void
}

// filtre ou tri : la liste change sans remonter l'écran ni ajouter d'étape au retour arrière
const IN_PLACE = { replace: true, preventScrollReset: true }

export function useListParams(defaultSort: string): ListParams {
  const [params, setParams] = useSearchParams()

  const setFilters = useCallback(
    (values: Record<string, string | string[] | undefined>) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(values)) {
            next.delete(key)
            if (Array.isArray(value)) value.forEach((v) => next.append(key, v))
            else if (value) next.set(key, value)
          }
          next.delete('page')
          return next
        },
        IN_PLACE,
      ),
    [setParams],
  )

  const setPage = useCallback(
    (page: number) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        if (page > 0) next.set('page', String(page))
        else next.delete('page')
        return next
      }),
    [setParams],
  )

  const setSort = useCallback(
    (sort: string) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('sort', sort)
          next.delete('page')
          return next
        },
        IN_PLACE,
      ),
    [setParams],
  )

  return useMemo(
    () => ({
      page: Math.max(0, Number(params.get('page') ?? 0) || 0),
      sort: params.get('sort') ?? defaultSort,
      get: (key: string) => params.get(key) ?? '',
      getAll: (key: string) => params.getAll(key),
      setFilters,
      setPage,
      setSort,
    }),
    [params, defaultSort, setFilters, setPage, setSort],
  )
}
