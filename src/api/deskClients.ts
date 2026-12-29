// Fiche client au guichet : recherche, création, pièces jointes et contrôle d'identité par l'agent
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { keys } from './keys'
import type { ClientCard, ClientIdentityBody, KycSide, NewClientBody } from './types'

/** le backend cherche à partir de 3 caractères */
export const MIN_CLIENT_QUERY = 3

/** téléphone ou numéro de pièce exact, ou nom parmi les clients de l'agence */
export function useClientSearch(q: string) {
  return useQuery({
    queryKey: keys.deskClientSearch(q),
    enabled: q.length >= MIN_CLIENT_QUERY,
    queryFn: async () => unwrap(await api.GET('/api/v1/agent/clients', { params: { query: { q } } })),
    retry: false,
    // statut KYC toujours à jour quand on refait la recherche
    staleTime: 0,
  })
}

export function useDeskClient(id: string) {
  return useQuery({
    queryKey: keys.deskClient(id),
    enabled: id !== '',
    queryFn: async () => unwrap(await api.GET('/api/v1/agent/clients/{id}', { params: { path: { id } } })),
    // la décision KYC arrive d'IFRIK ou du super partenaire
    refetchInterval: 30_000,
  })
}

/** une écriture à la fois par fiche : recto et verso choisis coup sur coup partent l'un après l'autre */
const oneByOne = (id: string) => ({ id: `desk-client-${id}` })

/** chaque enregistrement change la version du dossier : la fiche reçue remplace l'ancienne */
function useCardUpdate() {
  const qc = useQueryClient()
  return (card: ClientCard) => {
    qc.setQueryData(keys.deskClient(card.id), card)
    qc.invalidateQueries({ queryKey: ['desk', 'client-search'] })
  }
}

export function useCreateClient() {
  const update = useCardUpdate()
  return useMutation({
    mutationFn: async (body: NewClientBody) => unwrap(await api.POST('/api/v1/agent/clients', { body })),
    onSuccess: update,
  })
}

export function useUpdateClient(id: string) {
  const update = useCardUpdate()
  return useMutation({
    scope: oneByOne(id),
    mutationFn: async (body: ClientIdentityBody) =>
      unwrap(await api.PUT('/api/v1/agent/clients/{id}', { params: { path: { id } }, body })),
    onSuccess: update,
  })
}

/** recto ou verso de la pièce ; remplace la face déjà jointe */
export function useAttachDocument(id: string) {
  const update = useCardUpdate()
  return useMutation({
    scope: oneByOne(id),
    mutationFn: async ({ side, file }: { side: KycSide; file: File }) => {
      const form = new FormData()
      form.append('file', file)
      return unwrap(
        await api.POST('/api/v1/agent/clients/{id}/documents', { params: { path: { id }, query: { side } }, body: form }),
      )
    },
    onSuccess: update,
  })
}

/** contrôle consigné (auteur, agence, date, remarque), puis dossier envoyé à l'approbation */
export function useRecordCheck(id: string) {
  const update = useCardUpdate()
  return useMutation({
    scope: oneByOne(id),
    mutationFn: async ({ version, note }: { version: number; note?: string }) =>
      unwrap(
        await api.POST('/api/v1/agent/clients/{id}/kyc-check', {
          params: { path: { id } },
          body: { version, identityConfirmed: true, note },
        }),
      ),
    onSuccess: update,
  })
}
