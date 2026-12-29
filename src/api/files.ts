// Fichiers protégés (pièces KYC, justificatifs) : lus avec le jeton puis affichés en local
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'

async function fetchFile(id: string): Promise<Blob> {
  return unwrap(await api.GET('/api/v1/files/{id}', { params: { path: { id } }, parseAs: 'blob' }))
}

// Une adresse locale par fichier, partagée entre les écrans qui l'affichent
const shown = new Map<Blob, { url: string; users: number }>()

function localUrl(blob: Blob): string {
  let entry = shown.get(blob)
  if (!entry) {
    entry = { url: URL.createObjectURL(blob), users: 0 }
    shown.set(blob, entry)
  }
  return entry.url
}

function hold(blob: Blob): () => void {
  const entry = shown.get(blob)
  if (!entry) return () => {}
  entry.users++
  return () => {
    entry.users--
    // libération différée : un écran remonté aussitôt reprend la même adresse
    setTimeout(() => {
      if (entry.users > 0 || shown.get(blob) !== entry) return
      URL.revokeObjectURL(entry.url)
      shown.delete(blob)
    }, 1000)
  }
}

/** adresse locale d'un fichier, libérée quand plus aucun écran ne l'affiche */
export function useFileUrl(fileId: string | null | undefined) {
  const query = useQuery({
    queryKey: keys.file(fileId ?? ''),
    enabled: Boolean(fileId),
    queryFn: () => fetchFile(fileId!),
    staleTime: Infinity,
  })
  const blob = query.data
  const url = blob ? localUrl(blob) : null
  useEffect(() => (blob ? hold(blob) : undefined), [blob])
  return { url, type: blob?.type ?? null, isLoading: query.isLoading, error: query.error }
}

/** enregistre un fichier déjà reçu */
export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  // libération différée : un téléphone met plus de temps à prendre le fichier
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export async function downloadFile(id: string, name: string): Promise<void> {
  saveBlob(await fetchFile(id), name)
}

/** ouvre un fichier déjà reçu dans un nouvel onglet */
export function openBlob(blob: Blob): void {
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export async function openFile(id: string): Promise<void> {
  openBlob(await fetchFile(id))
}
