// Dossier KYC du client connecté
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { KycDraftRequest, KycFile, KycSide, KycState } from './types'

export function useMyKyc() {
  return useQuery({
    queryKey: keys.myKyc,
    queryFn: async () => unwrap(await api.GET('/api/v1/kyc/me')),
  })
}

/** état de l'identité pour les écrans d'envoi : une pièce expirée bloque même si le dossier reste validé */
export function useIdentityState(): KycState | 'EXPIRED' | undefined {
  const { data } = useMyKyc()
  return data && (data.expired ? 'EXPIRED' : data.status)
}

function useKycUpdate() {
  const qc = useQueryClient()
  return (file: KycFile) => {
    qc.setQueryData(keys.myKyc, file)
    qc.invalidateQueries({ queryKey: keys.me })
  }
}

export function useSaveKycDraft() {
  const update = useKycUpdate()
  return useMutation({
    mutationFn: async (body: KycDraftRequest) => unwrap(await api.PUT('/api/v1/kyc/me', { body })),
    onSuccess: update,
  })
}

export function useUploadKycDocument() {
  const update = useKycUpdate()
  return useMutation({
    mutationFn: async ({ side, file }: { side: KycSide; file: File }) => {
      const form = new FormData()
      form.append('file', file)
      return unwrap(await api.POST('/api/v1/kyc/me/documents', { params: { query: { side } }, body: form }))
    },
    onSuccess: update,
  })
}

export function useRemoveKycDocument() {
  const update = useKycUpdate()
  return useMutation({
    mutationFn: async (documentId: string) =>
      unwrap(await api.DELETE('/api/v1/kyc/me/documents/{documentId}', { params: { path: { documentId } } })),
    onSuccess: update,
  })
}

export function useSubmitKyc() {
  const update = useKycUpdate()
  return useMutation({
    mutationFn: async (version: number) => unwrap(await api.POST('/api/v1/kyc/me/submit', { body: { version } })),
    onSuccess: update,
  })
}
