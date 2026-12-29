// Demandes de transfert du guichet : devis, enregistrement, suivi et impression
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { unwrap } from './errors'
import { saveBlob } from './files'
import { keys } from './keys'
import type { CounterQuoteRequest, CounterRequestQuery, NewCounterRequest } from './types'

/** frais et total à montrer au client avant d'enregistrer */
export function useCounterQuote(req: CounterQuoteRequest | null) {
  return useQuery({
    queryKey: keys.deskQuote(
      req?.clientId ?? '',
      req?.originCountry ?? '',
      req?.destinationCountry ?? '',
      req?.amountXaf ?? 0,
    ),
    enabled: req !== null,
    queryFn: async () => unwrap(await api.POST('/api/v1/agent/transfer-requests/quote', { body: req! })),
    retry: false,
    staleTime: 60_000,
  })
}

export function useCreateRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ body, idempotencyKey }: { body: NewCounterRequest; idempotencyKey: string }) =>
      unwrap(
        await api.POST('/api/v1/agent/transfer-requests', {
          body,
          params: { header: { 'Idempotency-Key': idempotencyKey } },
        }),
      ),
    onSuccess: (r) => {
      qc.setQueryData(keys.deskRequest(r.reference), r)
      qc.invalidateQueries({ queryKey: keys.deskRequests })
    },
  })
}

/** demandes saisies ou encaissées par l'agence */
export function useDeskRequests(query: CounterRequestQuery, enabled = true) {
  return useQuery({
    queryKey: keys.deskRequestList(query),
    enabled,
    queryFn: async () => unwrap(await api.GET('/api/v1/agent/transfer-requests', { params: { query } })),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
}

export function useDeskRequest(reference: string, enabled = true) {
  return useQuery({
    queryKey: keys.deskRequest(reference),
    enabled,
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/agent/transfer-requests/{reference}', { params: { path: { reference } } })),
    // l'autorisation du décaissement arrive d'IFRIK
    refetchInterval: (query) => (query.state.data ? 30_000 : false),
  })
}

/** nom donné par le backend : il dit aussi si l'exemplaire est un duplicata */
function pdfName(response: Response, reference: string): string {
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(response.headers.get('Content-Disposition') ?? '')?.[1]
  return encoded ? decodeURIComponent(encoded) : `demande-${reference}.pdf`
}

/** PDF A4 de la demande : le premier est l'original, les suivants portent « DUPLICATA » */
export function usePrintRequest(reference: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const result = await api.POST('/api/v1/agent/transfer-requests/{reference}/form', {
        params: { path: { reference } },
        parseAs: 'blob',
      })
      return { pdf: unwrap(result), name: pdfName(result.response, reference) }
    },
    onSuccess: ({ pdf, name }) => saveBlob(pdf, name),
    // chaque impression est comptée : le nombre d'exemplaires est relu
    onSettled: () => qc.invalidateQueries({ queryKey: keys.deskRequests }),
  })
}
