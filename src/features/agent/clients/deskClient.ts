// Fiche client au guichet : champs exigés, corps envoyé à l'API, situation du KYC, messages dits à l'agent
import { ApiError } from '../../../api/errors'
import type { ClientIdentityBody, ConsentAcceptance, CounterKyc } from '../../../api/types'
import { DESK_REQUIRED, type KycForm } from '../../kyc/form/kycForm'

/** champs obligatoires restés vides, signalés avant l'envoi */
export function missingFields(form: KycForm): Record<string, string> {
  return Object.fromEntries(DESK_REQUIRED.filter((f) => !form[f].trim()).map((f) => [f, 'Ce champ est obligatoire.']))
}

/** signalements restants après la correction d'un champ */
export function without(errors: Record<string, string>, field: string): Record<string, string> {
  return Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field))
}

export function toIdentity(
  form: KycForm,
  version?: number | null,
  consents: ConsentAcceptance[] = [],
): ClientIdentityBody {
  const optional = (s: string) => s.trim() || undefined
  return {
    lastName: form.lastName.trim(),
    firstNames: form.firstNames.trim(),
    birthDate: form.birthDate,
    nationality: form.nationality,
    residenceCountry: form.residenceCountry,
    email: optional(form.email),
    addressLine: optional(form.addressLine),
    city: optional(form.city),
    idNumber: form.idNumber.trim(),
    idIssueDate: optional(form.idIssueDate),
    idExpiryDate: form.idExpiryDate,
    acceptedConsents: consents,
    version: version ?? undefined,
  }
}

/** l'API s'adresse au client : au guichet, c'est l'agent qui lit */
const DESK_MESSAGE: Record<string, string> = {
  'documents.FRONT': 'Joignez le recto de la carte.',
  'documents.BACK': 'Joignez le verso de la carte.',
  'idExpiryDate.EXPIRED': 'Cette carte est expirée : demandez une pièce valable.',
  'birthDate.UNDERAGE': 'Le client doit avoir 18 ans révolus.',
}

/** erreurs par champ ; à la création, l'API les nomme « identity.lastName » */
export function cardErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError)) return {}
  const out: Record<string, string> = {}
  for (const issue of err.problem.errors ?? []) {
    const field = issue.field.replace(/^identity\./, '')
    out[field] ??= DESK_MESSAGE[`${field}.${issue.code}`] ?? DESK_MESSAGE[field] ?? issue.message
  }
  return out
}

/** où en est l'identité du client, du point de vue du guichet */
export type Clearance = 'cleared' | 'waiting' | 'to_check' | 'complement' | 'rejected' | 'expired'

export function clearanceOf(kyc: Pick<CounterKyc, 'status' | 'expired' | 'canSendTransfer'>): Clearance {
  if (kyc.canSendTransfer) return 'cleared'
  if (kyc.expired) return 'expired'
  switch (kyc.status) {
    case 'SUBMITTED':
      return 'waiting'
    case 'COMPLEMENT_REQUESTED':
      return 'complement'
    case 'REJECTED':
      return 'rejected'
    default:
      return 'to_check'
  }
}

/** la recherche ressemble-t-elle à un numéro de téléphone ? (il est alors repris dans la nouvelle fiche) */
export function looksLikePhone(q: string): boolean {
  return /^\+?[\d\s.-]{8,20}$/.test(q.trim())
}
