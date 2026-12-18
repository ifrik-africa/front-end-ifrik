// Fichiers protégés (pièces KYC, justificatifs) : lus avec le jeton puis affichés en local
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'

async function fetchFile(id: string): Promise<Blob> {
  return unwrap(await api.GET('/api/v1/files/{id}', { params: { path: { id } }, parseAs: 'blob' }))
}

/** adresse locale d'un fichier, libérée quand le composant disparaît */
export function useFileUrl(fileId: string | null | undefined) {
  const query = useQuery({
    queryKey: keys.file(fileId ?? ''),
    enabled: Boolean(fileId),
    queryFn: () => fetchFile(fileId!),
    staleTime: Infinity,
  })
  const blob = query.data
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob])
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])
  return { url, type: blob?.type ?? null, isLoading: query.isLoading, error: query.error }
}

export async function downloadFile(id: string, name: string): Promise<void> {
  const blob = await fetchFile(id)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function openFile(id: string): Promise<void> {
  const blob = await fetchFile(id)
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
